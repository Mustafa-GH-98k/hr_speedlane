import z from 'zod';
import {
  optionalEnumFieldValidator,
  optionalStringFieldValidator,
  positiveNumberParamValidator,
  stringFieldValidator,
} from './sharedSchema';
import { CompanySize } from '@prisma/client';

export const updateCompanyDetailsSchema = z.object({
  params: z.object({
    id: positiveNumberParamValidator('id'),
  }),
  body: z.object({
    name: optionalStringFieldValidator('name'),
    industry: optionalStringFieldValidator('industry'), //string and not enum as we implicitly update otherIndustry + set industry to OTHER
    size: optionalEnumFieldValidator('size', CompanySize),
    subDomain: optionalStringFieldValidator('subDomain'),
  }),
});

export const checkSubdomainSchema = z.object({
  query: z.object({
    subdomain: stringFieldValidator(
      'subdomain',
      3,
      'Subdomain must be at least 3 characters long',
    ),
  }),
});
