import HttpStatusCode from 'http-status-codes';
import { BaseErrorResponse, CustomError } from './custom-error';

export interface UnauthorizeErrorMap {
  code: string;
  message?: string;
}

export class UnauthorizeError extends CustomError {
  private _code: string;
  private _message: string;

  constructor(errorMap: UnauthorizeErrorMap) {
    super(HttpStatusCode.UNAUTHORIZED);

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
