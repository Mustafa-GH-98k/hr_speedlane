import { ApiError } from '@/errorHandlers';

export enum ErrorCodes {
  BAD_REQUEST = 400,
  NOT_FOUND = 404,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500,
  TOO_MANY_REQUESTS = 429,
}

export class NotFoundError extends ApiError {
  constructor(message = 'Resource not found') {
    super(ErrorCodes.NOT_FOUND, message);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Unauthorized access') {
    super(ErrorCodes.UNAUTHORIZED, message);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'Unauthorized access') {
    super(ErrorCodes.FORBIDDEN, message);
  }
}

export class ConflictError extends ApiError {
  constructor(message = 'Conflict') {
    super(ErrorCodes.CONFLICT, message);
  }
}

export class BadRequestError extends ApiError {
  constructor(message = 'Bad request') {
    super(ErrorCodes.BAD_REQUEST, message);
  }
}

export class TooManyRequestsError extends ApiError {
  constructor(message = 'Too many requests') {
    super(ErrorCodes.TOO_MANY_REQUESTS, message);
  }
}
