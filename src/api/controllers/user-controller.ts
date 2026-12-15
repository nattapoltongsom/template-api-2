import { Router as ExpressRouter, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { UserServiceInterface } from '../../domain/user/interface';
import { ErrorCode } from '../../helpers/enum/error-code';
import { NotFoundError } from '../../helpers/errors/not-found-error';
import { requireAuth } from '../middlewares/auth-middleware';
import {
  createUserRequestValidator,
  getUserByIdRequestValidator,
} from '../middlewares/request-validators/user-validate';
import { Router } from './router-interface';

export class UserController implements Router {
  constructor(private readonly userService: UserServiceInterface) {}

  public route(): ExpressRouter {
    const router = ExpressRouter();
    router.get('/:id', requireAuth(), getUserByIdRequestValidator(), this.getUserById.bind(this));
    router.post('/', requireAuth(), createUserRequestValidator(), this.createUser.bind(this));

    return router;
  }

  public async getUserById(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    const user = await this.userService.getUserById(id);

    if (!user) {
      throw new NotFoundError({
        code: ErrorCode.NOT_FOUND,
        message: 'User not found',
      });
    }

    res.status(StatusCodes.OK).json({
      id: user.getId(),
      name: user.getName(),
      lastname: user.getLastname(),
      email: user.getEmail(),
      createdAt: user.getCreatedAt(),
    });
  }

  public async createUser(req: Request, res: Response): Promise<void> {
    const id = await this.userService.createUser({
      name: req.body.name.trim(),
      lastname: req.body.lastname.trim(),
      email: req.body.email.trim().toLowerCase(),
    });

    res.status(StatusCodes.CREATED).json({ id });
  }
}
