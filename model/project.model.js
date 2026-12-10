const mongoose = require("mongoose");
const jsonOptions = require("./json.options");
const { PRIORITIES, PROJECT_STATUSES } = require("../config/constants");

const { ObjectId } = mongoose.Schema.Types;

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required."],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: PROJECT_STATUSES, default: "Active" },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    manager: { type: ObjectId, ref: "User", required: true },
    members: [{ type: ObjectId, ref: "User" }],
    startDate: Date,
    dueDate: { type: Date, required: [true, "Due date is required."] },
    createdBy: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, dueDate: 1 });
projectSchema.index({ members: 1 });
projectSchema.index({ manager: 1 });

projectSchema.set("toJSON", jsonOptions());

module.exports = mongoose.model("Project", projectSchema);
