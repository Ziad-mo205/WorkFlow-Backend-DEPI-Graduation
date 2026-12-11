const mongoose = require("mongoose");
const jsonOptions = require("./json.options");

const { ObjectId } = mongoose.Schema.Types;

const leaveSchema = new mongoose.Schema(
  {
    employee: { type: ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["Annual", "Sick", "Emergency", "Unpaid"],
      required: [true, "Leave type is required."],
    },
    startDate: { type: Date, required: [true, "Start date is required."] },
    endDate: { type: Date, required: [true, "End date is required."] },
    days: { type: Number, required: true, min: 1 },
    reason: {
      type: String,
      required: [true, "Reason is required."],
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    reviewedBy: { type: ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true },
);

leaveSchema.index({ employee: 1, createdAt: -1 });
leaveSchema.index({ status: 1, createdAt: -1 });

leaveSchema.set("toJSON", jsonOptions());

module.exports = mongoose.model("Leave", leaveSchema);