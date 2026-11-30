import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';
import { badRequest } from '../utils/AppError';

type Target = 'body' | 'query' | 'params';

declare global {
  namespace Express {
    interface Request {
      validated?: Record<string, any>;
    }
  }
}

export const validate =
  (schema: ZodType<Record<string, any>>, target: Target = 'body') =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const message = result.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ');
      return next(badRequest(message, 'VALIDATION_ERROR'));
    }

    if (target === 'body') {
      req.body = result.data;
    } else {
      req.validated = result.data;
    }
    next();
  };
