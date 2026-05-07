import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: "text" },
    description: { type: String, trim: true },
    status: { type: String, enum: ["Planning", "Active", "On Hold", "Completed"], default: "Planning", index: true },
    priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium", index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    dueDate: { type: Date, index: true },
    progress: { type: Number, default: 0, min: 0, max: 100 }
  },
  { timestamps: true }
);

projectSchema.index({ title: "text", description: "text" });

export default mongoose.model("Project", projectSchema);
