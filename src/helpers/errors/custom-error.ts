export interface BaseErrorResponse {
  code: string;
  message: string;
}

export abstract class CustomError<E extends BaseErrorResponse = BaseErrorResponse> extends Error {
  private _statusCode: number;

  constructor(statusCode: number) {
    super();

    this._statusCode = statusCode;
  }

  public getStatusCode(): number {
    return this._statusCode;
  }

  public abstract getSchema(): E;
}
