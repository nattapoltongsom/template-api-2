import 'source-map-support/register';
import cors from 'cors';
import express, { Express } from 'express';
import correlator from 'express-correlation-id';
import Container from './api/di/container';
import errorHandler from './api/middlewares/error-handler';
import router from './api/routes';

export const createApp = async (overrideContainer?: Container): Promise<Express> => {
  const container = overrideContainer ?? (await Container.initialize());
  const app = express();

  app.use(cors());
  app.use(correlator());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(router(container));
  app.use(errorHandler());

  return app;
};

export default createApp;
