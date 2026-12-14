import HttpStatusCode from 'http-status-codes';
import { BaseErrorResponse, CustomError } from './custom-error';

export interface InternalErrorMap {
  code: string;
  message?: string;
}

export class InternalError extends CustomError {
  private _code: string;
  private _message: string;

  constructor(errorMap: InternalErrorMap) {
    super(HttpStatusCode.INTERNAL_SERVER_ERROR);

    this._code = errorMap.code;
    this._message = errorMap.message || '';
  }

  public getSchema(): BaseErrorResponse {
    return {
      code: this._code,
      message: this._message,
    };
  }
}
