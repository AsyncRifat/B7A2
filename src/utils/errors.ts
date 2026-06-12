import { StatusCodes } from 'http-status-codes';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors: string | string[];

  constructor(
    message: string,
    statusCode: number = StatusCodes.INTERNAL_SERVER_ERROR,
    errors: string | string[] = message,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
