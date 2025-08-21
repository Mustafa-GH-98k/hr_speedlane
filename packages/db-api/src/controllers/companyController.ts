import { handleErrorResponse, handleSuccessResponse } from '@/helpers';
import * as companyService from '@/services/company/companyService';
import { Request, Response } from 'express';

export const getCompanyDetailsByUser = async (req: Request, res: Response) => {
  const userId = req.body.user.id;

  try {
    const response = await companyService.getCompanyDetailsByUser({
      userId: userId,
    });
    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error fetching company details for user: ${userId}`,
      source: 'companyController.getCompanyDetailsByUser',
    });
  }
};

export const updateCompanyDetails = async (req: Request, res: Response) => {
  const userId = req.body.user.id;
  const companyId = parseInt(req.params.id);
  const { name, industry, size, subDomain } = req.body;

  try {
    const response = await companyService.updateCompanyDetails({
      id: companyId,
      userId: userId,
      name,
      industry,
      size,
      subDomain,
    });
    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error updating company details`,
      source: 'companyController.updateCompanyDetails',
    });
  }
};
