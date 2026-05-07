import express from "express";
import { addComment, createTask, deleteTask, getComments, getTasks, updateTask } from "../controllers/taskController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";
import { body } from "express-validator";
import { objectIdParam, taskRules, taskUpdateRules } from "../middleware/validators.js";

const router = express.Router();

router.use(protect);
router.route("/")
  .get(getTasks)
  .post(requireRole("Admin"), taskRules, validate, createTask);

router.route("/:id")
  .patch(objectIdParam, taskUpdateRules, validate, updateTask)
  .delete(requireRole("Admin"), objectIdParam, validate, deleteTask);

router.route("/:id/comments")
  .get(objectIdParam, validate, getComments)
  .post(objectIdParam, body("body").trim().notEmpty().withMessage("Comment is required"), validate, addComment);

export default router;
