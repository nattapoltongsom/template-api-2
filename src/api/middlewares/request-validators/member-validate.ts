import { NextFunction, Request, Response } from 'express';
import { ErrorCode } from '../../../helpers/enum/error-code';
import { BadRequestError } from '../../../helpers/errors/bad-request-error';

export const getMemberByIdRequestValidator = () => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const id = req.params.id;
    if (typeof id !== 'string' || !id.trim()) {
      throw new BadRequestError({
        code: ErrorCode.INVALID_INPUT,
        message: 'Parameter id is required',
      });
    }

    next();
  };
};
