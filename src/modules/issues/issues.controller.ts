import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { sendSuccess } from '../../utils/response';
import {
  createIssue,
  deleteIssue,
  getAllIssues,
  getIssueById,
  updateIssue,
} from './issues.service';
import {
  CreateIssueBody,
  IssueQueryParams,
  UpdateIssueBody,
} from './issues.types';
import {
  validateCreateIssueBody,
  validateIssueQuery,
  validateUpdateIssueBody,
} from './issues.validation';

export const createIssueHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = validateCreateIssueBody(req.body as CreateIssueBody);
    const issue = await createIssue(body, req.user!);
    sendSuccess(res, StatusCodes.CREATED, 'Issue created successfully', issue);
  } catch (error) {
    next(error);
  }
};

export const getAllIssuesHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const params = validateIssueQuery(req.query as IssueQueryParams);
    const issues = await getAllIssues(params);
    sendSuccess(res, StatusCodes.OK, 'Issues retrived successfully', issues);
  } catch (error) {
    next(error);
  }
};

export const getIssueByIdHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid issue id',
        errors: 'id must be a number',
      });
      return;
    }
    const issue = await getIssueById(id);
    sendSuccess(res, StatusCodes.OK, 'Issue retrived successfully', issue);
  } catch (error) {
    next(error);
  }
};

export const updateIssueHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid issue id',
        errors: 'id must be a number',
      });
      return;
    }
    const body = validateUpdateIssueBody(req.body as UpdateIssueBody);
    const issue = await updateIssue(id, body, req.user!);
    sendSuccess(res, StatusCodes.OK, 'Issue updated successfully', issue);
  } catch (error) {
    next(error);
  }
};

export const deleteIssueHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid issue id',
        errors: 'id must be a number',
      });
      return;
    }
    await deleteIssue(id);
    sendSuccess(res, StatusCodes.OK, 'Issue deleted successfully');
  } catch (error) {
    next(error);
  }
};
