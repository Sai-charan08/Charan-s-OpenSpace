import Activity from "../models/Activity.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { ApiError } from "../utils/apiError.js";

export async function getTeam(req, res, next) {
  try {
    const users = await User.find().select("-password").sort({ name: 1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const updates = (({ name, title, avatar, skills }) => ({ name, title, avatar, skills }))(req.body);
    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

    if (updates.avatar && updates.avatar.startsWith("data:image/") && updates.avatar.length > 4_000_000) {
      throw new ApiError(413, "Profile image must be smaller than 3 MB");
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select("-password");
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function addMemberToProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.projectId);
    const member = await User.findById(req.body.userId);

    if (!project) throw new ApiError(404, "Project not found");
    if (!member) throw new ApiError(404, "User not found");

    if (!project.teamMembers.map(String).includes(String(member._id))) {
      project.teamMembers.push(member._id);
      await project.save();
    }

    await Activity.create({
      actor: req.user._id,
      project: project._id,
      type: "MEMBER_UPDATED",
      message: `${req.user.name} added ${member.name} to ${project.title}`
    });

    res.json({ project: await project.populate("teamMembers", "name email avatar role title") });
  } catch (error) {
    next(error);
  }
}

export async function removeMemberFromProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) throw new ApiError(404, "Project not found");

    project.teamMembers = project.teamMembers.filter((id) => String(id) !== req.params.userId);
    await project.save();

    res.json({ project: await project.populate("teamMembers", "name email avatar role title") });
  } catch (error) {
    next(error);
  }
}
