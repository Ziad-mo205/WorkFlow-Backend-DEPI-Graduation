const mongoose = require("mongoose");
const jsonOptions = require("./json.options");
const { PRIORITIES, TASK_STATUSES } = require("../config/constants");

const { ObjectId } = mongoose.Schema.Types;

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
    checklist: [
      {
        text: { type: String, required: true, trim: true },
        completed: { type: Boolean, default: false },
      },
    ],
    comments: [
      {
        user: { type: ObjectId, ref: "User" },
        text: { type: String, required: true, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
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
