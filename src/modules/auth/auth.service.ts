import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import { pool } from "../../config/database";
import { env } from "../../config/env";
import { AppError } from "../../utils/errors";
import { signToken } from "../../utils/jwt";
import {
  LoginBody,
  SafeUser,
  SignupBody,
  UserRecord,
} from "./auth.types";

const toSafeUser = (user: UserRecord): SafeUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  created_at: user.created_at,
  updated_at: user.updated_at,
});

export const registerUser = async (body: SignupBody): Promise<SafeUser> => {
  const existing = await pool.query<UserRecord>(
    "SELECT id FROM users WHERE email = $1",
    [body.email]
  );

  if (existing.rowCount && existing.rowCount > 0) {
    throw new AppError(
      "Email already registered",
      StatusCodes.BAD_REQUEST,
      "A user with this email already exists"
    );
  }

  const hashedPassword = await bcrypt.hash(body.password, env.bcryptSaltRounds);

  const result = await pool.query<UserRecord>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [body.name, body.email, hashedPassword, body.role]
  );

  return toSafeUser(result.rows[0]);
};

export const loginUser = async (
  body: LoginBody
): Promise<{ token: string; user: SafeUser }> => {
  const result = await pool.query<UserRecord>(
    "SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = $1",
    [body.email]
  );

  if (!result.rowCount || result.rowCount === 0) {
    throw new AppError(
      "Invalid credentials",
      StatusCodes.UNAUTHORIZED,
      "Email or password is incorrect"
    );
  }

  const user = result.rows[0];
  const isMatch = await bcrypt.compare(body.password, user.password);

  if (!isMatch) {
    throw new AppError(
      "Invalid credentials",
      StatusCodes.UNAUTHORIZED,
      "Email or password is incorrect"
    );
  }

  const token = signToken({
    id: user.id,
    name: user.name,
    role: user.role,
  });

  return { token, user: toSafeUser(user) };
};
