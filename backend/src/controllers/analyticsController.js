import Activity from "../models/Activity.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";

export async function getAnalytics(req, res, next) {
  try {
    const scope = req.user.role === "Admin" ? {} : { assignee: req.user._id };
    const now = new Date();

    const [projects, tasks, users, activities] = await Promise.all([
      Project.find(req.user.role === "Admin" ? {} : { teamMembers: req.user._id }),
      Task.find(scope).populate("assignee", "name avatar title"),
      User.find().select("name avatar title role lastActiveAt"),
      Activity.find().populate("actor", "name avatar").sort({ createdAt: -1 }).limit(12)
    ]);

    const statusCounts = ["Todo", "In Progress", "Completed", "Blocked"].map((status) => ({
      name: status,
      value: tasks.filter((task) => task.status === status).length
    }));

    const productivity = users.map((user) => {
      const assigned = tasks.filter((task) => String(task.assignee?._id) === String(user._id));
      return {
        name: user.name.split(" ")[0],
        completed: assigned.filter((task) => task.status === "Completed").length,
        active: assigned.filter((task) => task.status === "In Progress").length
      };
    });

    res.json({
      stats: {
        totalProjects: projects.length,
        completedTasks: tasks.filter((task) => task.status === "Completed").length,
        pendingTasks: tasks.filter((task) => ["Todo", "In Progress", "Blocked"].includes(task.status)).length,
        overdueTasks: tasks.filter((task) => task.deadline && task.deadline < now && task.status !== "Completed").length
      },
      statusCounts,
      productivity,
      activities
    });
  } catch (error) {
    next(error);
  }
}
