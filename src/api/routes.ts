import { Router as ExpressRouter, Response } from 'express';
import { MemberController } from './controllers/member-controller';
import { UserController } from './controllers/user-controller';
import Container, { ProviderName } from './di/container';
import logRequest from './middlewares/log-request-middleware';

export interface Router {
  route(): ExpressRouter;
}

const registeredRouter = (container: Container): ExpressRouter => {
  const router = ExpressRouter({ caseSensitive: false });

  const memberController = container.getInstance<MemberController>(ProviderName.MEMBER_CONTROLLER);
  const userController = container.getInstance<UserController>(ProviderName.USER_CONTROLLER);

  router.get('/health', (_, res: Response) => res.sendStatus(200));
  router.get('/APP_COMMIT_ID', (_, res: Response) => {
    res.status(200);
    res.json({
      APP_COMMIT_ID: process.env.APP_COMMIT_ID,
    });
  });

  // Flow 1: API -> Service -> External HTTP Adapter (Mockoon)
  router.use('/members', logRequest(), memberController.route());

  // Flow 2: API -> Service -> DB Repository (PostgreSQL)
  router.use('/users', logRequest(), userController.route());

  return router;
};

export default registeredRouter;
