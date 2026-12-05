const mongoose = require("mongoose");
const jsonOptions = require("./json.options");
const { LEAVE_STATUSES, LEAVE_TYPES } = require("../config/constants");

const { ObjectId } = mongoose.Schema.Types;

const leaveSchema = new mongoose.Schema(
  {
    employee: { type: ObjectId, ref: "User", required: true },
    type: { type: String, enum: LEAVE_TYPES, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    days: { type: Number, required: true, min: 1 },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: LEAVE_STATUSES, default: "Pending" },
    reviewedBy: { type: ObjectId, ref: "User" },
    reviewedAt: Date,
    rejectionReason: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true },
);

leaveSchema.index({ employee: 1, createdAt: -1 });
leaveSchema.index({ status: 1, createdAt: -1 });

leaveSchema.set("toJSON", jsonOptions());

module.exports = mongoose.model("Leave", leaveSchema);
