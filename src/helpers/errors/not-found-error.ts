import HttpStatusCode from 'http-status-codes';
import { BaseErrorResponse, CustomError } from './custom-error';

export interface NotFoundErrorMap {
  code: string;
  message: string;
}

interface NotFoundResponse extends BaseErrorResponse {
  id?: string;
}

export class NotFoundError extends CustomError<NotFoundResponse> {
  private _code: string;
  private _message: string;

  constructor(errorMap: NotFoundErrorMap) {
    super(HttpStatusCode.NOT_FOUND);

    this._code = errorMap.code;
    this._message = errorMap.message || '';
  }

  public getSchema(): NotFoundResponse {
    return {
      code: this._code,
      message: this._message,
    };
  }
}
