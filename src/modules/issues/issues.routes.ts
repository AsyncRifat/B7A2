import { Router } from "express";
import { authenticate, authorizeMaintainer } from "../../middleware/auth";
import {
  createIssueHandler,
  deleteIssueHandler,
  getAllIssuesHandler,
  getIssueByIdHandler,
  updateIssueHandler,
} from "./issues.controller";

const router = Router();

router.get("/", getAllIssuesHandler);
router.get("/:id", getIssueByIdHandler);
router.post("/", authenticate, createIssueHandler);
router.patch("/:id", authenticate, updateIssueHandler);
router.delete("/:id", authenticate, authorizeMaintainer, deleteIssueHandler);

export default router;
