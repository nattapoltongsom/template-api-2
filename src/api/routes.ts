import { Router as ExpressRouter, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ErrorCode } from '../helpers/enum/error-code';
import { NotFoundError } from '../helpers/errors/not-found-error';
import { MemberController } from './controllers/member-controller';
import { ReadinessProbeDependency } from './controllers/router-interface';
import { UserController } from './controllers/user-controller';
import Container, { ProviderName } from './di/container';
import logRequest from './middlewares/log-request-middleware';

const registeredRouter = (container: Container): ExpressRouter => {
  const router = ExpressRouter({ caseSensitive: false });

  const memberController = container.getInstance<MemberController>(ProviderName.MEMBER_CONTROLLER);
  const userController = container.getInstance<UserController>(ProviderName.USER_CONTROLLER);
  const dbProbe = container.getInstance<ReadinessProbeDependency>(ProviderName.POSTGRES_POOL);

  router.get('/health', (_, res: Response) => res.sendStatus(StatusCodes.OK));
  router.get('/health/ready', async (_, res: Response) => {
    const isDbUp = await dbProbe.ping();
    res.status(isDbUp ? StatusCodes.OK : StatusCodes.SERVICE_UNAVAILABLE).json({
      status: isDbUp ? 'ok' : 'degraded',
      database: isDbUp ? 'up' : 'down',
    });
  });
  router.get('/APP_COMMIT_ID', (_, res: Response) => {
    res.status(StatusCodes.OK).json({
      APP_COMMIT_ID: process.env.APP_COMMIT_ID,
    });
  });

  // Flow 1: API -> Service -> External HTTP Adapter (Mockoon)
  router.use('/members', logRequest(), memberController.route());

  // Flow 2: API -> Service -> DB Repository (PostgreSQL)
  router.use('/users', logRequest(), userController.route());

  // Fallback 404 JSON handler for unmatched routes
  router.use((req: Request) => {
    throw new NotFoundError({
      code: ErrorCode.NOT_FOUND,
      message: `Route ${req.method} ${req.originalUrl} not found`,
    });
  });

  return router;
};

export default registeredRouter;
