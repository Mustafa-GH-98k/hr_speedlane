import { CompanyIndustry, CompanyNeed, CompanyRole, CompanySize } from "@prisma/client";
import { BadRequestError, UnauthorizedError } from "@/errorHandlers/apiErrors"
import { readPrisma, writePrisma } from "@/prisma"
import { UserRole } from "@prisma/client"
import { hasCompletedOnboarding } from "@/helpers";

interface CreateOnboardingParams {
    userId : number ,
    companyName: string,
    subdomain : string ,
    size : CompanySize,
    industry : CompanyIndustry
    otherIndustry ?: string //  optional free text if industry = OTHER
    selectedNeed : CompanyNeed ,
    companyOwnerRole : CompanyRole ,
    companyOwnerRoleOther ?: string

  }


// onboarding creates stuff
export const createOnboarding = async ({userId , companyName, subdomain, size, industry, otherIndustry, selectedNeed , companyOwnerRole , companyOwnerRoleOther}: CreateOnboardingParams) => {

    if (await hasCompletedOnboarding(userId)) {
        throw new BadRequestError('User has already completed onboarding');
      }
    
      if (await readPrisma.company.findUnique({ where: { subDomain: subdomain } })) {
        throw new BadRequestError('Subdomain already exists');
      }
    
      if (industry === CompanyIndustry.OTHER && !otherIndustry) {
        throw new BadRequestError('otherIndustry is required when industry is OTHER');
      }
    
      if (companyOwnerRole === CompanyRole.OTHER && !companyOwnerRoleOther) {
        throw new BadRequestError('companyOwnerRoleOther is required when companyOwnerRole is OTHER');
      }
    
      // Create company
      const company = await writePrisma.company.create({
        data: {
          name: companyName,
          subDomain: subdomain,
          size,
          industry,
          selectedNeed,
          ...(industry === CompanyIndustry.OTHER && { otherIndustry })
        }
      });
    
      // Create company owner
      await writePrisma.companyOwner.create({
        data: { userId, companyId: company.id }
      });
    
      // Create company owner role
      await writePrisma.companyOwnerRole.create({
        data: {
          userId,
          companyId: company.id,
          role: companyOwnerRole,
          ...(companyOwnerRole === CompanyRole.OTHER && { otherRole: companyOwnerRoleOther })
        }
      });
    
      return { message: "Onboarding successful" };
}