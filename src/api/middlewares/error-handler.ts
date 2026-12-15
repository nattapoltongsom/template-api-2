import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ErrorCode } from '../../helpers/enum/error-code';
import { CustomError } from '../../helpers/errors/custom-error';
import { logger } from '../../helpers/Logger/logger-helper';

export default () =>
  (error: Error, req: Request, res: Response, __: NextFunction): void => {
    if (error instanceof CustomError) {
      res.status(error.getStatusCode()).json(error.getSchema());
      return;
    }

    if (error instanceof SyntaxError && 'body' in error) {
      res.status(StatusCodes.BAD_REQUEST).json({
        code: ErrorCode.INVALID_INPUT,
        message: 'Invalid JSON payload',
      });
      return;
    }

    logger.error({
      errorCode: ErrorCode.INTERNAL_ERROR,
      description: error.message,
      location: `${req.method} ${req.originalUrl}`,
    });

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Internal server error',
    });
  };
