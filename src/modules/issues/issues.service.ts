import { StatusCodes } from "http-status-codes";
import { pool } from "../../config/database";
import { AppError } from "../../utils/errors";
import { JwtPayload } from "../../utils/jwt";
import {
  CreateIssueBody,
  IssueQueryParams,
  IssueRecord,
  IssueWithReporter,
  ReporterInfo,
  UpdateIssueBody,
} from "./issues.types";

const fetchReportersByIds = async (
  ids: number[]
): Promise<Map<number, ReporterInfo>> => {
  const reporterMap = new Map<number, ReporterInfo>();

  if (ids.length === 0) {
    return reporterMap;
  }

  const uniqueIds = [...new Set(ids)];
  const placeholders = uniqueIds.map((_, i) => `$${i + 1}`).join(", ");

  const result = await pool.query<ReporterInfo>(
    `SELECT id, name, role FROM users WHERE id IN (${placeholders})`,
    uniqueIds
  );

  for (const reporter of result.rows) {
    reporterMap.set(reporter.id, reporter);
  }

  return reporterMap;
};

const attachReporter = (
  issue: IssueRecord,
  reporterMap: Map<number, ReporterInfo>
): IssueWithReporter => {
  const reporter = reporterMap.get(issue.reporter_id);

  if (!reporter) {
    throw new AppError(
      "Reporter not found",
      StatusCodes.INTERNAL_SERVER_ERROR,
      `Reporter with id ${issue.reporter_id} does not exist`
    );
  }

  return {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    type: issue.type,
    status: issue.status,
    reporter,
    created_at: issue.created_at,
    updated_at: issue.updated_at,
  };
};

export const createIssue = async (
  body: CreateIssueBody,
  user: JwtPayload
): Promise<IssueRecord> => {
  const result = await pool.query<IssueRecord>(
    `INSERT INTO issues (title, description, type, reporter_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, description, type, status, reporter_id, created_at, updated_at`,
    [body.title, body.description, body.type, user.id]
  );

  return result.rows[0];
};

export const getAllIssues = async (
  params: IssueQueryParams
): Promise<IssueWithReporter[]> => {
  const conditions: string[] = [];
  const values: string[] = [];
  let paramIndex = 1;

  if (params.type) {
    conditions.push(`type = $${paramIndex++}`);
    values.push(params.type);
  }

  if (params.status) {
    conditions.push(`status = $${paramIndex++}`);
    values.push(params.status);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderDirection = params.sort === "oldest" ? "ASC" : "DESC";

  const result = await pool.query<IssueRecord>(
    `SELECT id, title, description, type, status, reporter_id, created_at, updated_at
     FROM issues
     ${whereClause}
     ORDER BY created_at ${orderDirection}`,
    values
  );

  const reporterIds = result.rows.map((issue) => issue.reporter_id);
  const reporterMap = await fetchReportersByIds(reporterIds);

  return result.rows.map((issue) => attachReporter(issue, reporterMap));
};

export const getIssueById = async (id: number): Promise<IssueWithReporter> => {
  const result = await pool.query<IssueRecord>(
    `SELECT id, title, description, type, status, reporter_id, created_at, updated_at
     FROM issues WHERE id = $1`,
    [id]
  );

  if (!result.rowCount || result.rowCount === 0) {
    throw new AppError(
      "Issue not found",
      StatusCodes.NOT_FOUND,
      `Issue with id ${id} does not exist`
    );
  }

  const reporterMap = await fetchReportersByIds([result.rows[0].reporter_id]);
  return attachReporter(result.rows[0], reporterMap);
};

export const updateIssue = async (
  id: number,
  body: UpdateIssueBody,
  user: JwtPayload
): Promise<IssueRecord> => {
  const existing = await pool.query<IssueRecord>(
    `SELECT id, title, description, type, status, reporter_id, created_at, updated_at
     FROM issues WHERE id = $1`,
    [id]
  );

  if (!existing.rowCount || existing.rowCount === 0) {
    throw new AppError(
      "Issue not found",
      StatusCodes.NOT_FOUND,
      `Issue with id ${id} does not exist`
    );
  }

  const issue = existing.rows[0];

  if (user.role === "contributor") {
    if (issue.reporter_id !== user.id) {
      throw new AppError(
        "Access denied",
        StatusCodes.FORBIDDEN,
        "Contributors can only update their own issues"
      );
    }

    if (issue.status !== "open") {
      throw new AppError(
        "Cannot update issue",
        StatusCodes.CONFLICT,
        "Contributors can only update issues with open status"
      );
    }

    if (body.status !== undefined) {
      throw new AppError(
        "Access denied",
        StatusCodes.FORBIDDEN,
        "Contributors cannot change issue status"
      );
    }
  }

  const fields: string[] = [];
  const values: (string | number)[] = [];
  let paramIndex = 1;

  if (body.title !== undefined) {
    fields.push(`title = $${paramIndex++}`);
    values.push(body.title);
  }
  if (body.description !== undefined) {
    fields.push(`description = $${paramIndex++}`);
    values.push(body.description);
  }
  if (body.type !== undefined) {
    fields.push(`type = $${paramIndex++}`);
    values.push(body.type);
  }
  if (body.status !== undefined && user.role === "maintainer") {
    fields.push(`status = $${paramIndex++}`);
    values.push(body.status);
  }

  fields.push(`updated_at = NOW()`);
  values.push(id);

  const result = await pool.query<IssueRecord>(
    `UPDATE issues SET ${fields.join(", ")}
     WHERE id = $${paramIndex}
     RETURNING id, title, description, type, status, reporter_id, created_at, updated_at`,
    values
  );

  return result.rows[0];
};

export const deleteIssue = async (id: number): Promise<void> => {
  const result = await pool.query("DELETE FROM issues WHERE id = $1", [id]);

  if (!result.rowCount || result.rowCount === 0) {
    throw new AppError(
      "Issue not found",
      StatusCodes.NOT_FOUND,
      `Issue with id ${id} does not exist`
    );
  }
};
