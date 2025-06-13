import { Request, Response } from 'express';
import { handleErrorResponse, handleSuccessResponse } from '@/helpers';
import { getPaginationParams } from '@/utils/paramValidation';
import * as locationService from '@/services/location/locationService';

export const getAllLocations = async (
  req: Request,
  res: Response,
  count: boolean = false,
) => {
  const { page, limit } = getPaginationParams(req);

  try {
    const response = await locationService.getAllLocations({
      page,
      limit,
      count,
    });

    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Failed to fetch locations, page: ${page}, limit: ${limit}`,
      source: 'locationController.getAllLocations',
    });
  }
};
