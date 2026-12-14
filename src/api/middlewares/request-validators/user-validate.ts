import { NextFunction, Request, Response } from 'express';
import { ErrorCode } from '../../../helpers/enum/error-code';
import { BadRequestError } from '../../../helpers/errors/bad-request-error';

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 255;

export const getUserByIdRequestValidator = () => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestError({
        code: ErrorCode.INVALID_INPUT,
        message: 'Parameter id must be a positive integer',
      });
    }

    next();
  };
};

export const createUserRequestValidator = () => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { name, lastname, email } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim() || name.trim().length > MAX_NAME_LENGTH) {
      throw new BadRequestError({
        code: ErrorCode.INVALID_INPUT,
        message: `Field name is required and must not exceed ${MAX_NAME_LENGTH} characters`,
      });
    }

    if (typeof lastname !== 'string' || !lastname.trim() || lastname.trim().length > MAX_NAME_LENGTH) {
      throw new BadRequestError({
        code: ErrorCode.INVALID_INPUT,
        message: `Field lastname is required and must not exceed ${MAX_NAME_LENGTH} characters`,
      });
    }

    if (typeof email !== 'string' || email.trim().length > MAX_EMAIL_LENGTH || !SIMPLE_EMAIL_REGEX.test(email.trim())) {
      throw new BadRequestError({
        code: ErrorCode.INVALID_INPUT,
        message: 'Field email must be a valid email address',
      });
    }

    next();
  };
};
