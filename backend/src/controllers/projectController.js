import Activity from "../models/Activity.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { ApiError } from "../utils/apiError.js";

async function recalculateProjectProgress(projectId) {
  const tasks = await Task.find({ project: projectId });
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  await Project.findByIdAndUpdate(projectId, { progress });
}

export async function getProjects(req, res, next) {
  try {
    const { search = "", status, priority } = req.query;
    const query = req.user.role === "Admin" ? {} : { teamMembers: req.user._id };

    if (search) query.$text = { $search: search };
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const projects = await Project.find(query)
      .populate("owner teamMembers", "name email avatar role title")
      .sort({ updatedAt: -1 });

    res.json({ projects });
  } catch (error) {
    next(error);
  }
}

export async function createProject(req, res, next) {
  try {
    const project = await Project.create({
      ...req.body,
      owner: req.user._id,
      teamMembers: Array.from(new Set([req.user._id.toString(), ...(req.body.teamMembers || [])]))
    });

    await Activity.create({
      actor: req.user._id,
      project: project._id,
      type: "PROJECT_CREATED",
      message: `${req.user.name} created ${project.title}`
    });

    res.status(201).json({ project: await project.populate("owner teamMembers", "name email avatar role title") });
  } catch (error) {
    next(error);
  }
}

export async function getProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id).populate("owner teamMembers", "name email avatar role title");
    if (!project) throw new ApiError(404, "Project not found");

    const tasks = await Task.find({ project: project._id }).populate("assignee", "name avatar role title");
    res.json({ project, tasks });
  } catch (error) {
    next(error);
  }
}

export async function updateProject(req, res, next) {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate("owner teamMembers", "name email avatar role title");
    if (!project) throw new ApiError(404, "Project not found");

    await Activity.create({
      actor: req.user._id,
      project: project._id,
      type: "PROJECT_UPDATED",
      message: `${req.user.name} updated ${project.title}`
    });

    res.json({ project });
  } catch (error) {
    next(error);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new ApiError(404, "Project not found");

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    await Activity.create({
      actor: req.user._id,
      type: "PROJECT_DELETED",
      message: `${req.user.name} deleted ${project.title}`
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export { recalculateProjectProgress };
