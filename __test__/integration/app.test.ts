import { Express } from 'express';
import inject from 'light-my-request';
import { MemberController } from '../../src/api/controllers/member-controller';
import { ReadinessProbeDependency } from '../../src/api/controllers/router-interface';
import { UserController } from '../../src/api/controllers/user-controller';
import Container, { ProviderName } from '../../src/api/di/container';
import { MemberServiceInterface } from '../../src/domain/member/interface';
import { User } from '../../src/domain/user/entity';
import { UserServiceInterface } from '../../src/domain/user/interface';
import { ErrorCode } from '../../src/helpers/enum/error-code';
import { NotFoundError } from '../../src/helpers/errors/not-found-error';
import { createApp } from '../../src/index';

describe('HTTP Integration Smoke Harness (createApp)', () => {
  let app: Express;
  let mockMemberService: jest.Mocked<MemberServiceInterface>;
  let mockUserService: jest.Mocked<UserServiceInterface>;
  let mockDbProbe: jest.Mocked<ReadinessProbeDependency>;

  beforeEach(async () => {
    jest.spyOn(console, 'info').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    mockMemberService = {
      getMemberById: jest.fn(),
    };
    mockUserService = {
      createUser: jest.fn(),
      getUserById: jest.fn(),
    };
    mockDbProbe = {
      ping: jest.fn().mockResolvedValue(true),
      close: jest.fn().mockResolvedValue(undefined),
    };

    const instances = new Map<ProviderName, unknown>([
      [ProviderName.MEMBER_CONTROLLER, new MemberController(mockMemberService)],
      [ProviderName.USER_CONTROLLER, new UserController(mockUserService)],
      [ProviderName.POSTGRES_POOL, mockDbProbe],
    ]);

    app = await createApp(new Container(instances));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Health & Fallback Routes', () => {
    it('GET /health returns 200 OK', async () => {
      const res = await inject(app, { method: 'GET', url: '/health' });
      expect(res.statusCode).toBe(200);
    });

    it('GET /health/ready returns 200 when database probe succeeds', async () => {
      mockDbProbe.ping.mockResolvedValue(true);

      const res = await inject(app, { method: 'GET', url: '/health/ready' });

      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({ status: 'ok', database: 'up' });
    });

    it('GET /health/ready returns 503 when database probe fails', async () => {
      mockDbProbe.ping.mockResolvedValue(false);

      const res = await inject(app, { method: 'GET', url: '/health/ready' });

      expect(res.statusCode).toBe(503);
      expect(res.json()).toEqual({ status: 'degraded', database: 'down' });
    });

    it('returns 404 JSON for unmatched routes', async () => {
      const res = await inject(app, { method: 'GET', url: '/unknown-endpoint' });

      expect(res.statusCode).toBe(404);
      expect(res.json()).toEqual({
        code: ErrorCode.NOT_FOUND,
        message: 'Route GET /unknown-endpoint not found',
      });
    });
  });

  describe('Member Flow (/members)', () => {
    it('GET /members/:id forwards bearer token and returns member JSON with correlation header', async () => {
      mockMemberService.getMemberById.mockResolvedValue({
        id: 'mem-001',
        name: 'Jane Doe',
        email: 'jane@example.com',
        tier: 'GOLD',
      });

      const res = await inject(app, {
        method: 'GET',
        url: '/members/mem-001',
        headers: { authorization: 'Bearer token-123' },
      });

      expect(res.statusCode).toBe(200);
      expect(res.headers['x-correlation-id']).toBeDefined();
      expect(res.json()).toEqual({
        id: 'mem-001',
        name: 'Jane Doe',
        email: 'jane@example.com',
        tier: 'GOLD',
      });
      expect(mockMemberService.getMemberById).toHaveBeenCalledWith('mem-001', 'token-123');
    });

    it('GET /members/:id returns 400 when id fails validation', async () => {
      const res = await inject(app, { method: 'GET', url: '/members/%20' });

      expect(res.statusCode).toBe(400);
      expect(res.json().code).toBe(ErrorCode.INVALID_INPUT);
      expect(mockMemberService.getMemberById).not.toHaveBeenCalled();
    });

    it('GET /members/:id propagates CustomError from domain service', async () => {
      mockMemberService.getMemberById.mockRejectedValue(
        new NotFoundError({
          code: ErrorCode.NOT_FOUND,
          message: 'Member not found',
        }),
      );

      const res = await inject(app, { method: 'GET', url: '/members/missing-id' });

      expect(res.statusCode).toBe(404);
      expect(res.json()).toEqual({
        code: ErrorCode.NOT_FOUND,
        message: 'Member not found',
      });
    });
  });

  describe('User Flow (/users) & Error Pipeline', () => {
    it('POST /users trims/lowercases input and returns 201 with created id', async () => {
      mockUserService.createUser.mockResolvedValue(42);

      const res = await inject(app, {
        method: 'POST',
        url: '/users',
        payload: {
          name: '  Jane  ',
          lastname: '  Doe ',
          email: '  JANE.DOE@Example.COM ',
        },
      });

      expect(res.statusCode).toBe(201);
      expect(res.json()).toEqual({ id: 42 });
      expect(mockUserService.createUser).toHaveBeenCalledWith({
        name: 'Jane',
        lastname: 'Doe',
        email: 'jane.doe@example.com',
      });
    });

    it('POST /users returns 400 for invalid email', async () => {
      const res = await inject(app, {
        method: 'POST',
        url: '/users',
        payload: {
          name: 'Jane',
          lastname: 'Doe',
          email: 'not-an-email',
        },
      });

      expect(res.statusCode).toBe(400);
      expect(res.json().code).toBe(ErrorCode.INVALID_INPUT);
      expect(mockUserService.createUser).not.toHaveBeenCalled();
    });

    it('POST /users returns 400 for malformed JSON body', async () => {
      const res = await inject(app, {
        method: 'POST',
        url: '/users',
        headers: { 'content-type': 'application/json' },
        payload: '{"name": "broken-json"',
      });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({
        code: ErrorCode.INVALID_INPUT,
        message: 'Invalid JSON payload',
      });
    });

    it('GET /users/:id returns 200 with serialized user payload', async () => {
      const user = new User('Jane', 'Doe', 'jane@example.com');
      user.setId(7);
      const createdAt = new Date('2026-01-01T00:00:00.000Z');
      user.setCreatedAt(createdAt);
      mockUserService.getUserById.mockResolvedValue(user);

      const res = await inject(app, { method: 'GET', url: '/users/7' });

      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({
        id: 7,
        name: 'Jane',
        lastname: 'Doe',
        email: 'jane@example.com',
        createdAt: createdAt.toISOString(),
      });
    });

    it('GET /users/:id returns 404 when service returns null', async () => {
      mockUserService.getUserById.mockResolvedValue(null);

      const res = await inject(app, { method: 'GET', url: '/users/999' });

      expect(res.statusCode).toBe(404);
      expect(res.json()).toEqual({
        code: ErrorCode.NOT_FOUND,
        message: 'User not found',
      });
    });

    it('GET /users/:id returns 400 for non-integer id', async () => {
      const res = await inject(app, { method: 'GET', url: '/users/abc' });

      expect(res.statusCode).toBe(400);
      expect(res.json().code).toBe(ErrorCode.INVALID_INPUT);
      expect(mockUserService.getUserById).not.toHaveBeenCalled();
    });

    it('maps unexpected errors to 500 INTERNAL_ERROR without leaking stack traces', async () => {
      mockUserService.getUserById.mockRejectedValue(new Error('unexpected crash'));

      const res = await inject(app, { method: 'GET', url: '/users/7' });

      expect(res.statusCode).toBe(500);
      expect(res.json()).toEqual({
        code: ErrorCode.INTERNAL_ERROR,
        message: 'Internal server error',
      });
    });
  });
});
