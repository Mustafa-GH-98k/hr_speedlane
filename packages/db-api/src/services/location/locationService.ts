import { COMPANY_ID } from '@/constants';
import { readPrisma } from '@/prisma';

interface GetAllLocationsParams {
  page: number;
  limit: number;
  count?: boolean;
}

const minimalSelect = {
  id: true,
  name: true,
  country: true,
  city: true,
  address: true,
};

export const getAllLocations = async ({
  page,
  limit,
  count,
}: GetAllLocationsParams) => {
  const take = count ? Number.MAX_SAFE_INTEGER : limit + 1;
  const select = count ? { id: true } : minimalSelect;
  const locations = await readPrisma.location.findMany({
    where: {
      companyId: COMPANY_ID,
      deletedAt: null,
    },
    select,
    skip: page * limit,
    take,
  });
  const next = locations.length > limit;
  if (next) {
    locations.pop();
  }
  return { data: locations, next };
};
