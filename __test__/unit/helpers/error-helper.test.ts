import { handleHttpError } from '../../../src/helpers/error-helper';
import { BadRequestError } from '../../../src/helpers/errors/bad-request-error';
import { InternalError } from '../../../src/helpers/errors/internal-error';
import { NotFoundError } from '../../../src/helpers/errors/not-found-error';
import { UnauthorizeError } from '../../../src/helpers/errors/unauthorize-error';

describe('handleHttpError', () => {
  const makeAxiosError = (status: number, message = 'msg') => ({
    response: { status, data: { message } },
  });

  it('should error BadRequestError', () => {
    const err = makeAxiosError(400, '400');
    const result = handleHttpError(err, '400');

    expect(result).toBeInstanceOf(BadRequestError);
  });

  it('should error UnauthorizeError', () => {
    const err = makeAxiosError(401, '401');
    const result = handleHttpError(err);

    expect(result).toBeInstanceOf(UnauthorizeError);
  });

  it('should error NotFoundError ', () => {
    const err = makeAxiosError(404, '404');
    const result = handleHttpError(err, '404');

    expect(result).toBeInstanceOf(NotFoundError);
  });

  it('should error InternalError', () => {
    const err = makeAxiosError(500, '500');
    const result = handleHttpError(err);

    expect(result).toBeInstanceOf(InternalError);
  });

  it('should fallback to error.message when response data has no message (e.g. 404 {})', () => {
    const err = {
      message: 'Request failed with status code 404',
      response: { status: 404, data: {} },
    };
    const result = handleHttpError(err);

    expect(result).toBeInstanceOf(NotFoundError);
    expect(result.getSchema().message).toBe('Request failed with status code 404');
  });

  it('should return InternalError when error has no response (network/timeout error)', () => {
    const err = new Error('connect ETIMEDOUT');
    const result = handleHttpError(err);

    expect(result).toBeInstanceOf(InternalError);
    expect(result.getSchema().message).toBe('connect ETIMEDOUT');
  });
});
