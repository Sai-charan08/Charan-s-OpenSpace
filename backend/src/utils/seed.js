import dotenv from "dotenv";
import mongoose from "mongoose";
import Activity from "../models/Activity.js";
import Comment from "../models/Comment.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";

dotenv.config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Project.deleteMany(), Task.deleteMany(), Comment.deleteMany(), Activity.deleteMany()]);

  console.log("Database cleared. Charan's OpenSpace is ready for new input data.");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
