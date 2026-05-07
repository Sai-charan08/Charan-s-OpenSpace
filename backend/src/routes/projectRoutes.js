import express from "express";
import { createProject, deleteProject, getProject, getProjects, updateProject } from "../controllers/projectController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";
import { objectIdParam, projectRules, projectUpdateRules } from "../middleware/validators.js";

const router = express.Router();

router.use(protect);
router.route("/")
  .get(getProjects)
  .post(requireRole("Admin"), projectRules, validate, createProject);

router.route("/:id")
  .get(objectIdParam, validate, getProject)
  .patch(requireRole("Admin"), objectIdParam, projectUpdateRules, validate, updateProject)
  .delete(requireRole("Admin"), objectIdParam, validate, deleteProject);

export default router;
