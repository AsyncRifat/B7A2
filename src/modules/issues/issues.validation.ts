import { StatusCodes } from "http-status-codes";
import { AppError } from "../../utils/errors";
import {
  CreateIssueBody,
  IssueQueryParams,
  IssueStatus,
  IssueType,
  SortOrder,
  UpdateIssueBody,
} from "./issues.types";

const VALID_TYPES: IssueType[] = ["bug", "feature_request"];
const VALID_STATUSES: IssueStatus[] = ["open", "in_progress", "resolved"];
const VALID_SORT: SortOrder[] = ["newest", "oldest"];

export const validateCreateIssueBody = (body: CreateIssueBody): CreateIssueBody => {
  const { title, description, type } = body;

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    throw new AppError(
      "Title is required",
      StatusCodes.BAD_REQUEST,
      "title must be provided"
    );
  }

  if (title.length > 150) {
    throw new AppError(
      "Title too long",
      StatusCodes.BAD_REQUEST,
      "title must not exceed 150 characters"
    );
  }

  if (
    !description ||
    typeof description !== "string" ||
    description.trim().length < 20
  ) {
    throw new AppError(
      "Description is required",
      StatusCodes.BAD_REQUEST,
      "description must be at least 20 characters"
    );
  }

  if (!type || !VALID_TYPES.includes(type)) {
    throw new AppError(
      "Invalid issue type",
      StatusCodes.BAD_REQUEST,
      "type must be bug or feature_request"
    );
  }

  return { title: title.trim(), description: description.trim(), type };
};

export const validateUpdateIssueBody = (body: UpdateIssueBody): UpdateIssueBody => {
  const updates: UpdateIssueBody = {};

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim().length === 0) {
      throw new AppError(
        "Invalid title",
        StatusCodes.BAD_REQUEST,
        "title must be a non-empty string"
      );
    }
    if (body.title.length > 150) {
      throw new AppError(
        "Title too long",
        StatusCodes.BAD_REQUEST,
        "title must not exceed 150 characters"
      );
    }
    updates.title = body.title.trim();
  }

  if (body.description !== undefined) {
    if (
      typeof body.description !== "string" ||
      body.description.trim().length < 20
    ) {
      throw new AppError(
        "Invalid description",
        StatusCodes.BAD_REQUEST,
        "description must be at least 20 characters"
      );
    }
    updates.description = body.description.trim();
  }

  if (body.type !== undefined) {
    if (!VALID_TYPES.includes(body.type)) {
      throw new AppError(
        "Invalid issue type",
        StatusCodes.BAD_REQUEST,
        "type must be bug or feature_request"
      );
    }
    updates.type = body.type;
  }

  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status)) {
      throw new AppError(
        "Invalid status",
        StatusCodes.BAD_REQUEST,
        "status must be open, in_progress, or resolved"
      );
    }
    updates.status = body.status;
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(
      "No valid fields to update",
      StatusCodes.BAD_REQUEST,
      "Provide at least one field to update"
    );
  }

  return updates;
};

export const validateIssueQuery = (query: IssueQueryParams): IssueQueryParams => {
  const params: IssueQueryParams = {};

  const sort = (query.sort ?? "newest") as SortOrder;
  if (!VALID_SORT.includes(sort)) {
    throw new AppError(
      "Invalid sort parameter",
      StatusCodes.BAD_REQUEST,
      "sort must be newest or oldest"
    );
  }
  params.sort = sort;

  if (query.type !== undefined) {
    if (!VALID_TYPES.includes(query.type)) {
      throw new AppError(
        "Invalid type filter",
        StatusCodes.BAD_REQUEST,
        "type must be bug or feature_request"
      );
    }
    params.type = query.type;
  }

  if (query.status !== undefined) {
    if (!VALID_STATUSES.includes(query.status)) {
      throw new AppError(
        "Invalid status filter",
        StatusCodes.BAD_REQUEST,
        "status must be open, in_progress, or resolved"
      );
    }
    params.status = query.status;
  }

  return params;
};
