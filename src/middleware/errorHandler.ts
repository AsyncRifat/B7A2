import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../utils/errors";
import { sendError } from "../utils/response";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  console.error("Unhandled error:", err);
  return sendError(
    res,
    StatusCodes.INTERNAL_SERVER_ERROR,
    "Internal server error",
    "An unexpected error occurred"
  );
};

export const notFoundHandler = (
  _req: Request,
  res: Response
): Response => {
  return sendError(
    res,
    StatusCodes.NOT_FOUND,
    "Route not found",
    "The requested endpoint does not exist"
  );
};
