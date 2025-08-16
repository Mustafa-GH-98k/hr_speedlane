import { z } from 'zod';
import {
  stringFieldValidator,
  optionalStringFieldValidator,
  enumFieldValidator,
} from '@/schemas/sharedSchema';
import {
  CompanyIndustry,
  CompanyNeed,
  CompanyRole,
  CompanySize,
} from '@prisma/client';

export const createOnboardingSchema = z.object({
  body: z.object({
    companyName: stringFieldValidator('companyName'),
    subdomain: stringFieldValidator('subdomain'),
    size: enumFieldValidator('size', CompanySize),
    industry: enumFieldValidator('industry', CompanyIndustry),
    otherIndustry: optionalStringFieldValidator('otherIndustry'),
    selectedNeed: enumFieldValidator('selectedNeed', CompanyNeed),
    companyOwnerRole: enumFieldValidator('companyOwnerRole', CompanyRole),
    companyOwnerRoleOther: optionalStringFieldValidator(
      'companyOwnerRoleOther',
    ),
  }),
});
