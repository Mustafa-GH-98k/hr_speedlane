import { CompanyRole, Prisma, UserRole } from '@prisma/client';
import { writePrisma } from '../prisma';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';

type FakeUser = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  locationId: number;
  reportsToId: number | null;
  workSettingId: number | null;
  role: UserRole;
};

const hashPassword = (password: string) => bcrypt.hashSync(password, 10);

const generateFakeUsers = (count: number): FakeUser[] => {
  const roles = Object.values(UserRole);

  return Array.from({ length: count }, () => ({
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: hashPassword(faker.internet.password({ length: 12 })),
    locationId: faker.helpers.arrayElement([1, 2, 3]),
    role: faker.helpers.arrayElement(roles),
    reportsToId: null,
    workSettingId: null,
  }));
};

const users = [
  ...generateFakeUsers(90),
  {
    firstName: 'Admin',
    lastName: 'Test',
    email: 'admin@test.com',
    password: hashPassword('password123'),
    locationId: 1,
    reportsToId: null,
    workSettingId: null,
    role: UserRole.ADMIN,
  },
  {
    firstName: 'Manager',
    lastName: 'Test',
    email: 'manager@test.com',
    password: hashPassword('password123'),
    locationId: 1,
    reportsToId: null,
    workSettingId: null,
    role: UserRole.MANAGER,
  },
  {
    firstName: 'Employee',
    lastName: 'Test',
    email: 'employee@test.com',
    password: hashPassword('password123'),
    locationId: 1,
    reportsToId: null,
    workSettingId: null,
    role: UserRole.EMPLOYEE,
  },
  {
    firstName: 'Alexi',
    lastName: 'Akl',
    email: 'info@onramplebanon.com',
    password: hashPassword('password123'),
    locationId: 3,
    reportsToId: null,
    workSettingId: null,
    role: UserRole.ADMIN,
  },
];

const usersDepartments = [
  // Engineering Department
  { userId: 1, departmentId: 1 },
  { userId: 2, departmentId: 1 },
  { userId: 3, departmentId: 1 },
  { userId: 4, departmentId: 1 },
  { userId: 5, departmentId: 1 },
  { userId: 6, departmentId: 1 },
  { userId: 7, departmentId: 1 },
  { userId: 8, departmentId: 1 },

  // Marketing Department
  { userId: 9, departmentId: 2 },
  { userId: 10, departmentId: 2 },
  { userId: 11, departmentId: 2 },
  { userId: 12, departmentId: 2 },

  // Sales Department
  { userId: 13, departmentId: 3 },
  { userId: 14, departmentId: 3 },
  { userId: 15, departmentId: 3 },
  { userId: 16, departmentId: 3 },
  { userId: 17, departmentId: 3 },
];

const usersTeams = [
  { userId: 5, teamId: 2 },
  { userId: 6, teamId: 2 },
  { userId: 7, teamId: 2 },
  { userId: 8, teamId: 2 },

  { userId: 9, teamId: 3 },
  { userId: 10, teamId: 3 },

  { userId: 11, teamId: 4 },
  { userId: 12, teamId: 4 },
];

const usersGroups = [
  // Group 1: Book Club
  { userId: 1, groupId: 1 },
  { userId: 2, groupId: 1 },
  { userId: 3, groupId: 1 },
  { userId: 4, groupId: 1 },

  // Group 2: Couch Potato
  { userId: 1, groupId: 2 },
  { userId: 3, groupId: 2 },

  // Group 3: LOTR
  { userId: 2, groupId: 3 },
  { userId: 4, groupId: 3 },
  { userId: 5, groupId: 3 },
];

const usersUserPasswords = users.map((user, index) => ({
  userId: index + 1,
  password: user.password,
}));

const usersCompanyOwners = [
  {
    userId: 94,
    companyId: 1,
  },
  {
    userId: 91,
    companyId: 2,
  },
];

const usersCompanyOwnerRoles = [
  {
    userId: 94,
    companyId: 1,
    role: CompanyRole.OTHER,
    otherRole: 'Senior Developer',
  },
  {
    userId: 91,
    companyId: 2,
    role: CompanyRole.CEO_OWNER_FOUNDER,
  },
];

const usersUserCompanies = users.map((_, index) => ({
  userId: index + 1,
  companyId: index + 1 === 91 ? 2 : 1, //only user with id 91 is the owner of comapny 2 and belongs to it
}));

export const seedUsers = async () => {
  await writePrisma.$transaction(async (prisma: Prisma.TransactionClient) => {
    await Promise.all(
      users.map((user) =>
        prisma.user.create({
          data: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            locationId: user.locationId,
            role: user.role as UserRole,
            reportsToId: user.reportsToId,
            workSettingId: user.workSettingId,
          },
        }),
      ),
    );
  });

  seedUserRelations();
};

const seedUserRelations = async () => {
  usersUserCompanies.forEach(async (userUserCompany) => {
    await writePrisma.userCompany.create({
      data: {
        ...userUserCompany,
      },
    });
  });
  usersUserPasswords.forEach(async (userUserPassword) => {
    await writePrisma.userPassword.create({
      data: {
        ...userUserPassword,
      },
    });
  });
  usersDepartments.forEach(async (userDepartment) => {
    await writePrisma.userDepartment.create({
      data: {
        ...userDepartment,
      },
    });
  });
  usersTeams.forEach(async (userTeam) => {
    await writePrisma.userTeam.create({
      data: {
        ...userTeam,
      },
    });
  });
  usersGroups.forEach(async (userGroup) => {
    await writePrisma.userGroup.create({
      data: {
        ...userGroup,
      },
    });
  });
  usersCompanyOwners.forEach(async (userCompanyOwner) => {
    await writePrisma.companyOwner.create({
      data: {
        ...userCompanyOwner,
      },
    });
  });
  usersCompanyOwnerRoles.forEach(async (userCompanyOwnerRole) => {
    await writePrisma.companyOwnerRole.create({
      data: {
        ...userCompanyOwnerRole,
      },
    });
  });
};
