import { Request, Response } from 'express';
import { handleErrorResponse, handleSuccessResponse } from '@/helpers';
import * as userService from '@/services/user/userService';
import { getPaginationParams } from '@/utils/paramValidation';

export const getAllUsers = async (
  req: Request,
  res: Response,
  count: boolean = false,
) => {
  const { page, limit } = getPaginationParams(req);
  const { departmentId, teamId, groupId, locationId } = req.query;

  try {
    const response = await userService.getAllUsers({
      page,
      limit,
      count,
      query: {
        department: departmentId as string,
        team: teamId as string,
        group: groupId as string,
        location: locationId as string,
      },
    });

    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error fetching Users, page: ${page}, limit: ${limit}, department: ${departmentId}, team: ${teamId}, group: ${groupId}, location: ${locationId}`,
      source: 'userController.getAllUsers',
    });
  }
};

export const getAllUsersCount = async (req: Request, res: Response) => {
  return getAllUsers(req, res, true);
};

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = id || req.body.user.id;

  try {
    const response = await userService.getUserById({
      id: Number(userId),
    });

    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error fetching User, id: ${id}`,
      source: 'userController.getUserById',
    });
  }
};

export const createUser = async (req: Request, res: Response) => {
  const {
    firstName,
    lastName,
    password,
    email,
    role,
    locationId,
    reportsToId,
    workSettingId,
  } = req.body;

  try {
    const response = await userService.createUser({
      firstName,
      lastName,
      password,
      email,
      role,
      locationId,
      reportsToId,
      workSettingId,
    });

    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error creating User`,
      source: 'userController.createUser',
      reqBodyJson: JSON.stringify(req.body),
    });
  }
};

export const activateUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const response = await userService.activateUser({
      id: Number(id),
    });

    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error activating User: ${id}`,
      source: 'userController.activateUser',
    });
  }
};

export const unassignManager = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const response = await userService.unassignManager({
      id: Number(id),
    });

    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error unassigning Manager from User: ${id}`,
      source: 'userController.unassignManager',
    });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const {
    firstName,
    lastName,
    email,
    role,
    locationId,
    reportsToId,
    workSettingId,
  } = req.body;

  try {
    const response = await userService.updateUser({
      id: Number(id),
      firstName,
      lastName,
      email,
      role,
      locationId,
      reportsToId,
      workSettingId,
    });

    return handleSuccessResponse(res, response);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error updating User: ${id}`,
      source: 'userController.updateUser',
      reqBodyJson: JSON.stringify(req.body),
    });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await userService.deleteUser({
      id: Number(id),
    });

    return handleSuccessResponse(res);
  } catch (error) {
    handleErrorResponse({
      res,
      error,
      message: `Error deleting User '${id}'`,
      source: 'userController.deleteUser',
    });
  }
};
