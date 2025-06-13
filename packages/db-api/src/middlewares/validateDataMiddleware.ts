import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { handleErrorResponse } from '@/helpers';

export const validateData =
  (schema: z.ZodTypeAny) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        handleErrorResponse({
          res,
          error: error as ZodError,
          source: 'validation',
        });
      }
      next(error);
    }
  };
