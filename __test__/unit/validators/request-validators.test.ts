import { Request, Response } from 'express';
import { getMemberByIdRequestValidator } from '../../../src/api/middlewares/request-validators/member-validate';
import {
  createUserRequestValidator,
  getUserByIdRequestValidator,
} from '../../../src/api/middlewares/request-validators/user-validate';
import { BadRequestError } from '../../../src/helpers/errors/bad-request-error';

describe('Request Validators', () => {
  const res = {} as Response;

  describe('getMemberByIdRequestValidator', () => {
    it('should call next() when params.id is a non-empty string', () => {
      const next = jest.fn();
      const req = { params: { id: 'mem-001' } } as unknown as Request;

      getMemberByIdRequestValidator()(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('should throw BadRequestError when params.id is empty or whitespace', () => {
      const next = jest.fn();
      const badReq = { params: { id: '   ' } } as unknown as Request;

      expect(() => getMemberByIdRequestValidator()(badReq, res, next)).toThrow(BadRequestError);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('getUserByIdRequestValidator', () => {
    it('should call next() when params.id is a positive integer', () => {
      const next = jest.fn();
      const req = { params: { id: '1' } } as unknown as Request;

      getUserByIdRequestValidator()(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('should throw BadRequestError when params.id is non-numeric or <= 0', () => {
      const next = jest.fn();
      const badReq = { params: { id: 'abc' } } as unknown as Request;
      const zeroReq = { params: { id: '0' } } as unknown as Request;

      expect(() => getUserByIdRequestValidator()(badReq, res, next)).toThrow(BadRequestError);
      expect(() => getUserByIdRequestValidator()(zeroReq, res, next)).toThrow(BadRequestError);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('createUserRequestValidator', () => {
    it('should call next() for valid user payload', () => {
      const next = jest.fn();
      const req = {
        body: { name: 'Jane', lastname: 'Doe', email: 'jane@example.com' },
      } as unknown as Request;

      createUserRequestValidator()(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('should throw BadRequestError for blank fields or invalid email', () => {
      const next = jest.fn();
      const blankName = { body: { name: '', lastname: 'Doe', email: 'jane@example.com' } } as unknown as Request;
      const badEmail = { body: { name: 'Jane', lastname: 'Doe', email: 'not-an-email' } } as unknown as Request;

      expect(() => createUserRequestValidator()(blankName, res, next)).toThrow(BadRequestError);
      expect(() => createUserRequestValidator()(badEmail, res, next)).toThrow(BadRequestError);
      expect(next).not.toHaveBeenCalled();
    });
  });
});
