import HttpStatusCode from 'http-status-codes';
import { BaseErrorResponse, CustomError } from './custom-error';

export interface BadRequestErrorMap {
  code: string;
  message: string;
}

interface BadRequestResponse extends BaseErrorResponse {}

export class BadRequestError extends CustomError<BadRequestResponse> {
  private _code: string;
  private _message: string;

  constructor(errorMap: BadRequestErrorMap) {
    super(HttpStatusCode.BAD_REQUEST);

    this._code = errorMap.code;
    this._message = errorMap.message || '';
  }

  public getSchema(): BadRequestResponse {
    return {
      code: this._code,
      message: this._message,
    };
  }
}
