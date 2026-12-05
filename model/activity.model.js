const mongoose = require("mongoose");
const jsonOptions = require("./json.options");

const { ObjectId } = mongoose.Schema.Types;

const activitySchema = new mongoose.Schema(
  {
    actor: { type: ObjectId, ref: "User", required: true },
    action: { type: String, required: true, maxlength: 200 },
    entityType: {
      type: String,
      enum: ["User", "Project", "Task", "Leave", "Announcement"],
    },
    entityId: ObjectId,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 90 },
);

activitySchema.set("toJSON", jsonOptions());

module.exports = mongoose.model("Activity", activitySchema);
