import { NextFunction, Request, Response } from 'express';

export const requireAuth = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    //todo: add authentication logic here
    next();
  };
};
