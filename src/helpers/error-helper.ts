import { ErrorCode } from './enum/error-code';
import { BadRequestError } from './errors/bad-request-error';
import { CustomError } from './errors/custom-error';
import { InternalError } from './errors/internal-error';
import { NotFoundError } from './errors/not-found-error';
import { UnauthorizeError } from './errors/unauthorize-error';

export function handleHttpError(error: any, codePrefix = ''): CustomError {
  if (error?.response) {
    const fallbackMessage = error?.message || 'Internal server error';
    const message = error.response?.data?.message || fallbackMessage;

    switch (error.response.status) {
      case 400:
        return new BadRequestError({
          code: `${codePrefix}${ErrorCode.INVALID_INPUT}`,
          message,
        });
      case 401:
        return new UnauthorizeError({
          code: ErrorCode.UNAUTHORIZED,
          message,
        });
      case 404:
        return new NotFoundError({
          code: `${codePrefix}${ErrorCode.NOT_FOUND}`,
          message,
        });
      case 500:
        return new InternalError({
          code: ErrorCode.INTERNAL_ERROR,
          message,
        });
      default:
        return new InternalError({
          code: ErrorCode.INTERNAL_ERROR,
          message: 'Internal server error',
        });
    }
  }

  return new InternalError({
    code: ErrorCode.INTERNAL_ERROR,
    message: error?.message || 'Internal server error',
  });
}
