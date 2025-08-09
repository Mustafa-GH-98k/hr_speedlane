import { handleErrorResponse, handleSuccessResponse } from "@/helpers";
import * as onboardingService from '@/services/onboarding/onboardingService';
import { Request, Response } from 'express';


export const createOnboarding = async (req: Request, res: Response) => {
    const userId = req.body.user.id;
    const {
        companyName,
        subdomain,
        size,
        industry,
        otherIndustry,
        selectedNeed,
        companyOwnerRole,
        companyOwnerRoleOther,
      } = req.body;
  
    try {
        const response = await onboardingService.createOnboarding({
            userId,
            companyName,
            subdomain,
            size,
            industry,
            otherIndustry,
            selectedNeed,
            companyOwnerRole,
            companyOwnerRoleOther,
          });
      return handleSuccessResponse(res, response);
    } catch (error) {
      handleErrorResponse({
        res,
        error,
        message: `Error onboarding User: ${userId}`,
        source: 'onboardingController.createOnboarding',
      });
    }
  };