import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
    type: {
      type: String,
      enum: ["PROJECT_CREATED", "PROJECT_UPDATED", "PROJECT_DELETED", "TASK_CREATED", "TASK_UPDATED", "COMMENT_ADDED", "MEMBER_UPDATED"],
      required: true,
      index: true
    },
    message: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model("Activity", activitySchema);
