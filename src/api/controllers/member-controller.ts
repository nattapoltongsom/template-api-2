import { Router as ExpressRouter, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MemberServiceInterface } from '../../domain/member/interface';
import { requireAuth } from '../middlewares/auth-middleware';
import { getMemberByIdRequestValidator } from '../middlewares/request-validators/member-validate';
import { Router } from './router-interface';

export class MemberController implements Router {
  constructor(private readonly memberService: MemberServiceInterface) {}

  public route(): ExpressRouter {
    const router = ExpressRouter();
    router.get('/:id', requireAuth(), getMemberByIdRequestValidator(), this.getMemberById.bind(this));

    return router;
  }

  public async getMemberById(req: Request, res: Response): Promise<void> {
    const memberId = String(req.params.id).trim();
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';

    const member = await this.memberService.getMemberById(memberId, token);

    res.status(StatusCodes.OK).json(member);
  }
}
