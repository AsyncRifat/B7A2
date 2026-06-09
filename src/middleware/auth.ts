import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { verifyToken } from "../utils/jwt";
import { sendError } from "../utils/response";

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    sendError(
      res,
      StatusCodes.UNAUTHORIZED,
      "Authentication required",
      "Missing authorization token"
    );
    return;
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    sendError(
      res,
      StatusCodes.UNAUTHORIZED,
      "Invalid or expired token",
      "Token verification failed"
    );
  }
};

export const authorizeMaintainer = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || req.user.role !== "maintainer") {
    sendError(
      res,
      StatusCodes.FORBIDDEN,
      "Access denied",
      "Maintainer role required"
    );
    return;
  }
  next();
};
