import { OnboardingFormData } from ".";
import { CompanyIndustry, CompanyRole } from "./constants";

export function validateStep(formData: OnboardingFormData, step: number) {
    switch (step) {
      case 1:
        return !!formData.companyName && !!formData.subdomain && !!formData.size;
      case 2:
        return formData.industry === 'OTHER'
          ? !!formData.otherIndustry
          : !!formData.industry;
      case 3:
        return formData.companyOwnerRole === 'OTHER'
          ? !!formData.companyOwnerRoleOther
          : !!formData.companyOwnerRole;
      case 4:
        return !!formData.selectedNeed;
      default:
        return false;
    }
  }
  
export function cleanOnboardingPayload(formData: OnboardingFormData) {
    const payload: Partial<OnboardingFormData> = { ...formData };
  
    if (payload.industry !== CompanyIndustry.OTHER) {
      delete payload.otherIndustry;
    }
    if (payload.companyOwnerRole !== CompanyRole.OTHER) {
      delete payload.companyOwnerRoleOther;
    }
  
    return payload;
  }