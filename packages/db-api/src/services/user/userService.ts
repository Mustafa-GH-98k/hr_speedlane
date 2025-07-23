import { writePrisma, readPrisma } from '@/prisma';
import { COMPANY_ID } from '@/constants';
import { BadRequestError, NotFoundError } from '@/errorHandlers/apiErrors';
import { UserRole } from '@prisma/client';
import redis, { generateCacheKey, RedisResource } from '@/redis';
import { handlePrismaError } from '@/helpers';

interface GetAllUsersParams {
  page: number;
  limit: number;
  count?: boolean;
  query?: {
    department?: string;
    team?: string;
    group?: string;
    location?: string;
  };
}

interface GetUserByIdParams {
  id: number;
}

interface CreateUserParams {
  firstName: string;
  lastName: string;
  password: string;
  email: string;
  role: UserRole;
  locationId: number;
  reportsToId: number;
  workSettingId: number;
}

interface UpdateUserParams extends Partial<CreateUserParams> {
  id: number;
}

interface DeleteUserParams {
  id: number;
}

interface ActivateUserParams {
  id: number;
}

interface UnassignManagerParams {
  id: number;
}

const minimalSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  reportsToId: true,
};

// TODO: separate API to get user details, so we don't complicate the where clause
// TODO: separate APIs to update user details

export const getAllUsers = async ({
  limit,
  page,
  count,
  query,
}: GetAllUsersParams) => {
  const { department, group, location, team } = query || {};
  const departmentId = department ? Number(department) : null;
  const teamId = team ? Number(team) : null;
  const groupId = group ? Number(group) : null;
  const locationId = location ? Number(location) : null;

  // fetch 1 additional record to know if there's a next page
  const take = count ? Number.MAX_SAFE_INTEGER : limit + 1;
  const select = count ? { id: true } : minimalSelect;

  const users = await readPrisma.user.findMany({
    where: {
      deletedAt: null,
      location: {
        companyId: COMPANY_ID,
        deletedAt: null,
      },
      ...(departmentId && {
        userDepartments: {
          some: {
            departmentId: departmentId,
          },
        },
      }),
      ...(teamId && {
        userTeams: {
          some: {
            teamId: teamId,
          },
        },
      }),
      ...(groupId && {
        userGroups: {
          some: {
            groupId: groupId,
          },
        },
      }),
      ...(locationId && { locationId: locationId }),
    },
    skip: page * limit,
    take,
    select,
  });

  if (count) {
    return { count: users.length };
  }

  const next = users.length > limit;
  if (next) {
    users.pop(); // return only the limit
  }

  return { data: users, next };
};

export const getUserById = async ({ id }: GetUserByIdParams) => {
  const user = await readPrisma.user.findUnique({
    where: {
      id,
      location: {
        companyId: COMPANY_ID,
      },
      deletedAt: null,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      reportsToId: true,
      profile: {
        select: {
          title: true,
          profileImage: true,
        },
      },
    },
  });

  if (!user) {
    throw new NotFoundError(`User ${id} not found`);
  }

  return { data: user };
};

export const activateUser = async ({ id }: ActivateUserParams) => {
  const user = await readPrisma.user.findUnique({
    where: {
      id,
      location: {
        companyId: COMPANY_ID,
      },
    },
    select: {
      id: true,
    },
  });

  if (!user) {
    throw new NotFoundError(`User ${id} not found`);
  }

  const updatedUser = await writePrisma.user.update({
    where: { id },
    data: { deletedAt: null },
  });

  return { data: updatedUser };
};

export const createUser = async ({
  email,
  firstName,
  lastName,
  password,
  locationId,
  reportsToId,
  role,
  workSettingId,
}: CreateUserParams) => {
  const location = await readPrisma.location.findUnique({
    where: { id: locationId },
    select: { companyId: true },
  });

  if (!location || location?.companyId !== COMPANY_ID) {
    throw new BadRequestError(`Invalid location`);
  }

  // TODO check if external emails are allowed and validate

  // check if email already exists in the database
  const user = await readPrisma.user.findUnique({
    where: { email: email },
    select: {
      id: true,
      deletedAt: true,
      reportsToId: true,
    },
  });

  if (!user) {
    const newUser = await writePrisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        role,
        locationId,
        reportsToId,
        workSettingId,
      },
      select: {
        id: true,
      },
    });
    //add a local authentication method 
    await writePrisma.userPassword.create({
      data: {
        userId: newUser.id,
        password : password ,

      }
    })
    if (reportsToId) {
      updateReportsToIdCache(newUser.id, reportsToId);
    }
    return { data: newUser };
  } else {
    if (user.deletedAt) {
      throw new BadRequestError(
        `User with email ${email} exists but is currently deactivated`,
      );
    }
    throw new BadRequestError(`User with email ${email} already exists`);
  }
};

export const updateUser = async ({
  id,
  email,
  firstName,
  lastName,
  locationId,
  reportsToId,
  role,
  workSettingId,
}: UpdateUserParams) => {
  const location = await readPrisma.location.findUnique({
    where: { id: locationId },
    select: { companyId: true },
  });

  if (!location || location?.companyId !== COMPANY_ID) {
    throw new BadRequestError('Invalid location');
  }

  try {
    const updatedUser = await writePrisma.user.update({
      where: { id },
      data: {
        firstName,
        lastName,
        email,
        role,
        locationId,
        reportsToId,
        workSettingId,
      },
      select: minimalSelect,
    });

    const cachedReportsToId = await redis.get(
      generateCacheKey(RedisResource.UserManager, {
        userId: String(id),
      }),
    );

    if (
      reportsToId &&
      cachedReportsToId &&
      Number(cachedReportsToId) !== reportsToId
    ) {
      await updateReportsToIdCache(id, reportsToId);
    }

    return { data: updatedUser };
  } catch (error) {
    handlePrismaError({ error, message: `User not found: ${id}` });
  }
};

export const deleteUser = async ({ id }: DeleteUserParams) => {
  try {
    const deletedUser = await writePrisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
      select: { id: true },
    });

    return { data: deletedUser };
  } catch (error) {
    handlePrismaError({ error, message: `User not found: ${id}` });
  }
};

const updateReportsToIdCache = async (userId: number, reportsToId: number) => {
  const cacheKey = generateCacheKey(RedisResource.UserManager, {
    userId: String(userId),
  });
  await redis.set(cacheKey, String(reportsToId));
};

export const unassignManager = async ({ id }: UnassignManagerParams) => {
  const existingUser = await readPrisma.user.findUnique({
    where: { id, deletedAt: null },
    select: { reportsToId: true },
  });

  if (!existingUser) {
    throw new NotFoundError(`User not found: ${id}`);
  }

  if (!existingUser.reportsToId) {
    throw new BadRequestError(`User ${id} does not have a manager`);
  }

  const updatedUser = await writePrisma.user.update({
    where: { id },
    data: { reportsToId: null },
    select: minimalSelect,
  });

  await redis.del(
    generateCacheKey(RedisResource.UserManager, { userId: String(id) }),
  );

  return { data: updatedUser };
};
