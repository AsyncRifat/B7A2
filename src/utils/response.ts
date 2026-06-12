import { Response } from 'express';

interface SuccessResponse<T> {
  success: true;
  message: string;
  data?: T;
}

interface ErrorResponse {
  success: false;
  message: string;
  errors: string | string[];
}

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
): Response => {
  const body: SuccessResponse<T> = { success: true, message };
  if (data !== undefined) {
    body.data = data;
  }
  return res.status(statusCode).json(body);
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  errors: string | string[] = message,
): Response => {
  const body: ErrorResponse = { success: false, message, errors };
  return res.status(statusCode).json(body);
};
