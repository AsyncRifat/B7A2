import { StatusCodes } from "http-status-codes";
import { AppError } from "../../utils/errors";
import { LoginBody, SignupBody, UserRole } from "./auth.types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES: UserRole[] = ["contributor", "maintainer"];

export const validateSignupBody = (body: SignupBody): SignupBody => {
  const { name, email, password, role } = body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    throw new AppError(
      "Name is required",
      StatusCodes.BAD_REQUEST,
      "name must be provided"
    );
  }

  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email)) {
    throw new AppError(
      "Valid email is required",
      StatusCodes.BAD_REQUEST,
      "email must be a valid address"
    );
  }

  if (!password || typeof password !== "string" || password.length < 6) {
    throw new AppError(
      "Password is required",
      StatusCodes.BAD_REQUEST,
      "password must be provided"
    );
  }

  if (role !== undefined && !VALID_ROLES.includes(role)) {
    throw new AppError(
      "Invalid role",
      StatusCodes.BAD_REQUEST,
      "role must be contributor or maintainer"
    );
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: role ?? "contributor",
  };
};

export const validateLoginBody = (body: LoginBody): LoginBody => {
  const { email, password } = body;

  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email)) {
    throw new AppError(
      "Valid email is required",
      StatusCodes.BAD_REQUEST,
      "email must be a valid address"
    );
  }

  if (!password || typeof password !== "string") {
    throw new AppError(
      "Password is required",
      StatusCodes.BAD_REQUEST,
      "password must be provided"
    );
  }

  return { email: email.trim().toLowerCase(), password };
};
