import { NextFunction, Request, Response } from 'express';
import correlator from 'express-correlation-id';
import { logger } from '../../helpers/Logger/logger-helper';

export default () =>
  (req: Request, res: Response, next: NextFunction): void => {
    const correlationId = correlator.getId() || '';

    logger.request({
      method: req.method,
      path: req.originalUrl,
      query: req.query,
      body: req.body,
      header: `authorization : ${req.headers.authorization}`,
    });
    const originalJson = res.json;
    res.json = function (data) {
      res.setHeader('x-correlation-id', correlationId);
      logger.response({
        status: res.statusCode,
        response: data,
      });

      return originalJson.call(this, data);
    };
    next();
  };
