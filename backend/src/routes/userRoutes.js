import express from "express";
import { addMemberToProject, getTeam, removeMemberFromProject, updateProfile } from "../controllers/userController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.get("/", getTeam);
router.patch("/profile", updateProfile);
router.post("/projects/:projectId/members", requireRole("Admin"), addMemberToProject);
router.delete("/projects/:projectId/members/:userId", requireRole("Admin"), removeMemberFromProject);

export default router;
