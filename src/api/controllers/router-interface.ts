import { Router as ExpressRouter } from 'express';

export interface Router {
  route(): ExpressRouter;
}

export interface ReadinessProbeDependency {
  ping(): Promise<boolean>;
  close(): Promise<void>;
}
