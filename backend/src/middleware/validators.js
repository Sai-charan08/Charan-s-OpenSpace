import { body, param } from "express-validator";

export const signupRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password")
    .isStrongPassword({ minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 })
    .withMessage("Password must include uppercase, lowercase, number, and symbol"),
  body("role").optional().isIn(["Admin", "Member"])
];

export const loginRules = [
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required")
];

export const projectRules = [
  body("title").trim().notEmpty().withMessage("Project title is required"),
  body("description").optional().trim(),
  body("status").optional().isIn(["Planning", "Active", "On Hold", "Completed"]),
  body("priority").optional().isIn(["Low", "Medium", "High", "Critical"]),
  body("dueDate").optional().isISO8601().withMessage("Due date must be a valid date"),
  body("teamMembers").optional().isArray()
];

export const projectUpdateRules = [
  body("title").optional().trim().notEmpty().withMessage("Project title cannot be empty"),
  body("description").optional().trim(),
  body("status").optional().isIn(["Planning", "Active", "On Hold", "Completed"]),
  body("priority").optional().isIn(["Low", "Medium", "High", "Critical"]),
  body("dueDate").optional().isISO8601().withMessage("Due date must be a valid date"),
  body("teamMembers").optional().isArray()
];

export const taskRules = [
  body("title").trim().notEmpty().withMessage("Task title is required"),
  body("description").optional().trim(),
  body("project").notEmpty().withMessage("Project is required"),
  body("assignee").optional().isMongoId(),
  body("deadline").optional().isISO8601(),
  body("status").optional().isIn(["Todo", "In Progress", "Completed", "Blocked"]),
  body("priority").optional().isIn(["Low", "Medium", "High", "Critical"])
];

export const taskUpdateRules = [
  body("title").optional().trim().notEmpty().withMessage("Task title cannot be empty"),
  body("description").optional().trim(),
  body("assignee").optional().isMongoId(),
  body("deadline").optional().isISO8601(),
  body("status").optional().isIn(["Todo", "In Progress", "Completed", "Blocked"]),
  body("priority").optional().isIn(["Low", "Medium", "High", "Critical"])
];

export const objectIdParam = [param("id").isMongoId().withMessage("Invalid id")];
