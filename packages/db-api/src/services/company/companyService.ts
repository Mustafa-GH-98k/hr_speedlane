import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '@/errorHandlers/apiErrors';
import { userBelongsToCompany } from '@/helpers';
import { readPrisma, writePrisma } from '@/prisma';
import { CompanyIndustry, CompanyRole, CompanySize } from '@prisma/client';

interface GetCompanyDetailsByUserParams {
  userId: number;
}

type CompanyResponse = {
  id: number;
  name: string;
  industry: CompanyIndustry;
  size: CompanySize;
  subDomain: string;
  otherIndustry?: string;
  companyOwnerFirstName: string;
  companyOwnerLastName: string;
  companyOwnerRole: string;
  otherCompanyOwnerRole?: string;
};

interface UpdateCompanyDetailsParams {
  id: number;
  userId: number;
  name?: string;
  industry?: string; //implicitly set industry field to OTHER and update the otherIndustry field
  size?: CompanySize;
  subDomain?: string;
}

export const getCompanyDetailsByUser = async ({
  userId,
}: GetCompanyDetailsByUserParams) => {
  const user = await readPrisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError('User not found');
  }

  const userCompany = await readPrisma.userCompany.findUnique({
    where: { userId },
    include: {
      company: {
        include: {
          companyOwner: { include: { user: true } },
          companyOwnerRole: true,
        },
      },
    },
  });

  if (!userCompany || !userCompany.company) {
    //NOTE : instead of returning null , we're throwing an error here cause every user SHOULD be associated with a company in the app's flow
    throw new NotFoundError('User is not associated with a company');
  }

  const { company } = userCompany;

  if (!company.companyOwner) {
    throw new NotFoundError('Company owner not found');
  }

  if (!company.companyOwnerRole) {
    throw new NotFoundError('Company owner role not found');
  }

  const data: CompanyResponse = {
    id: company.id,
    name: company.name,
    industry: company.industry,
    size: company.size,
    subDomain: company.subDomain,
    companyOwnerFirstName: company.companyOwner.user.firstName,
    companyOwnerLastName: company.companyOwner.user.lastName,
    companyOwnerRole: company.companyOwnerRole.role,
  };

  if (company.industry === CompanyIndustry.OTHER && company.otherIndustry) {
    data.otherIndustry = company.otherIndustry;
  }

  if (
    company.companyOwnerRole.role === CompanyRole.OTHER &&
    company.companyOwnerRole.otherRole
  ) {
    data.otherCompanyOwnerRole = company.companyOwnerRole.otherRole;
  }

  return { data: data };
};

export const updateCompanyDetails = async ({
  id,
  userId,
  name,
  industry,
  size,
  subDomain,
}: UpdateCompanyDetailsParams) => {
  if (
    name === undefined &&
    industry === undefined &&
    size === undefined &&
    subDomain === undefined
  ) {
    //decided to throw instead of returning the original company to save querying resources costs
    throw new BadRequestError('No fields provided to update');
  }

  //decided not to refactor this check into a middleware
  if (!(await userBelongsToCompany(userId, id))) {
    throw new ForbiddenError('You are not allowed to update this company!');
  }

  const company = await readPrisma.company.findUnique({ where: { id } });
  if (!company) {
    throw new NotFoundError('Company not found');
  }

  // Build data object dynamically to skip undefined/null
  const data: Record<string, unknown> = {};

  if (name !== undefined && name !== company.name) data.name = name;
  if (industry !== undefined && industry !== company.otherIndustry) {
    data.industry = CompanyIndustry.OTHER;
    data.otherIndustry = industry;
  }
  if (size !== undefined && size !== company.size) data.size = size;
  if (subDomain !== undefined && subDomain !== company.subDomain) {
    if (await readPrisma.company.findUnique({ where: { subDomain } })) {
      throw new BadRequestError('Subdomain already exists');
    }
    data.subDomain = subDomain;
  }

  //TODO map to DTO using mapper library
  if (Object.keys(data).length === 0) {
    const companyDTO = {
      id: company.id,
      name: company.name,
      industry: company.industry,
      otherIndustry: company.otherIndustry,
      size: company.size,
      subDomain: company.subDomain,
    };
    return { data: { ...companyDTO, noChanges: true } };
  }

  const updatedCompany = await writePrisma.company.update({
    where: { id },
    data,
  });
  const updatedCompanyDTO = {
    id: updatedCompany.id,
    name: updatedCompany.name,
    industry: updatedCompany.industry,
    otherIndustry: updatedCompany.otherIndustry,
    size: updatedCompany.size,
    subDomain: updatedCompany.subDomain,
  };

  return { data: updatedCompanyDTO };
};

export const checkSubdomainAvailability = async (subdomain: string) => {
  const existingCompany = await readPrisma.company.findUnique({
    where: {
      subDomain: subdomain,
    },
  });

  return { data: { available: !existingCompany } };
};
