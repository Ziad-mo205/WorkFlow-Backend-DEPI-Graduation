const mongoose = require("mongoose");
const jsonOptions = require("./json.options");
const { PRIORITIES, TASK_STATUSES } = require("../config/constants");

const { ObjectId } = mongoose.Schema.Types;

const checklistSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  completed: { type: Boolean, default: false },
});
checklistSchema.set("toJSON", jsonOptions());

const commentSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
commentSchema.set("toJSON", jsonOptions());

const taskSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    title: {
      type: String,
      required: [true, "Task title is required."],
      trim: true,
      minlength: 3,
      maxlength: 150,
    },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    project: { type: ObjectId, ref: "Project", required: true },
    assignee: { type: ObjectId, ref: "User", required: true },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    status: { type: String, enum: TASK_STATUSES, default: "To Do" },
    dueDate: { type: Date, required: [true, "Due date is required."] },
    checklist: [checklistSchema],
    comments: [commentSchema],
    completedAt: Date,
    createdBy: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

taskSchema.index({ assignee: 1, status: 1 });
taskSchema.index({ project: 1 });
taskSchema.index({ status: 1, dueDate: 1 });
taskSchema.index({ completedAt: 1 });

taskSchema.pre("save", async function () {
  if (this.isModified("status")) {
    this.completedAt = this.status === "Completed" ? new Date() : null;
  }
});

taskSchema.set("toJSON", jsonOptions());

module.exports = mongoose.model("Task", taskSchema);
