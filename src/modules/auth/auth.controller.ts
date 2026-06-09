import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { sendSuccess } from "../../utils/response";
import { loginUser, registerUser } from "./auth.service";
import { LoginBody, SignupBody } from "./auth.types";
import { validateLoginBody, validateSignupBody } from "./auth.validation";

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const body = validateSignupBody(req.body as SignupBody);
    const user = await registerUser(body);
    sendSuccess(res, StatusCodes.CREATED, "User registered successfully", user);
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const body = validateLoginBody(req.body as LoginBody);
    const data = await loginUser(body);
    sendSuccess(res, StatusCodes.OK, "Login successful", data);
  } catch (error) {
    next(error);
  }
};
