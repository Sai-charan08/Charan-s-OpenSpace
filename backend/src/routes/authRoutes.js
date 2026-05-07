import express from "express";
import { login, me, signup } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/errorHandler.js";
import { loginRules, signupRules } from "../middleware/validators.js";

const router = express.Router();

router.post("/signup", signupRules, validate, signup);
router.post("/login", loginRules, validate, login);
router.get("/me", protect, me);

export default router;
