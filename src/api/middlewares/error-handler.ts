import { NextFunction, Request, Response } from 'express';
import { ErrorCode } from '../../helpers/enum/error-code';
import { CustomError } from '../../helpers/errors/custom-error';

export default () =>
  (error: Error, _: Request, res: Response, __: NextFunction): void => {
    let statusCode = 500;
    let response: any = {
      code: ErrorCode.INTERNAL_ERROR,
      message: error.message,
    };

    if (error instanceof CustomError) {
      statusCode = error.getStatusCode();
      response = error.getSchema();
    }

    res.status(statusCode).json(response);
  };
