import Activity from "../models/Activity.js";
import Comment from "../models/Comment.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { ApiError } from "../utils/apiError.js";
import { recalculateProjectProgress } from "./projectController.js";

function canUpdateTask(user, task) {
  return user.role === "Admin" || String(task.assignee?._id || task.assignee) === String(user._id);
}

export async function getTasks(req, res, next) {
  try {
    const query = {};
    if (req.query.project) query.project = req.query.project;
    if (req.query.status) query.status = req.query.status;
    if (req.user.role !== "Admin") query.assignee = req.user._id;

    const tasks = await Task.find(query)
      .populate("project", "title priority dueDate")
      .populate("assignee createdBy", "name email avatar role title")
      .sort({ deadline: 1 });

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const project = await Project.findById(req.body.project);
    if (!project) throw new ApiError(404, "Project not found");

    const task = await Task.create({
      ...req.body,
      createdBy: req.user._id,
      activity: [{ actor: req.user._id, message: `${req.user.name} created this task` }]
    });

    await recalculateProjectProgress(task.project);
    await Activity.create({
      actor: req.user._id,
      project: task.project,
      task: task._id,
      type: "TASK_CREATED",
      message: `${req.user.name} created task ${task.title}`
    });

    res.status(201).json({
      task: await task.populate("project assignee createdBy", "title name email avatar role title")
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new ApiError(404, "Task not found");
    if (!canUpdateTask(req.user, task)) throw new ApiError(403, "Members can update only assigned tasks");

    const allowedMemberFields = ["status"];
    const updates = req.user.role === "Admin"
      ? req.body
      : Object.fromEntries(Object.entries(req.body).filter(([key]) => allowedMemberFields.includes(key)));

    Object.assign(task, updates);
    task.activity.push({ actor: req.user._id, message: `${req.user.name} updated task` });
    await task.save();

    await recalculateProjectProgress(task.project);
    await Activity.create({
      actor: req.user._id,
      project: task.project,
      task: task._id,
      type: "TASK_UPDATED",
      message: `${req.user.name} moved ${task.title} to ${task.status}`
    });

    res.json({ task: await task.populate("project assignee createdBy", "title name email avatar role title") });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new ApiError(404, "Task not found");

    const projectId = task.project;
    await task.deleteOne();
    await recalculateProjectProgress(projectId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function addComment(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new ApiError(404, "Task not found");

    const comment = await Comment.create({
      task: task._id,
      author: req.user._id,
      body: req.body.body
    });

    await Activity.create({
      actor: req.user._id,
      project: task.project,
      task: task._id,
      type: "COMMENT_ADDED",
      message: `${req.user.name} commented on ${task.title}`
    });

    res.status(201).json({ comment: await comment.populate("author", "name avatar role title") });
  } catch (error) {
    next(error);
  }
}

export async function getComments(req, res, next) {
  try {
    const comments = await Comment.find({ task: req.params.id })
      .populate("author", "name avatar role title")
      .sort({ createdAt: -1 });
    res.json({ comments });
  } catch (error) {
    next(error);
  }
}
