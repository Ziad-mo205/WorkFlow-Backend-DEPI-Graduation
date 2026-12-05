const mongoose = require("mongoose");
const jsonOptions = require("./json.options");
const { AUDIENCES } = require("../config/constants");

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      maxlength: 100,
    },
    content: { type: String, trim: true, maxlength: 5000, default: "" },
    audience: { type: String, enum: AUDIENCES, default: "All employees" },
    isImportant: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
    },
    attachment: { type: String, trim: true, maxlength: 200, default: "" },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

announcementSchema.index({ status: 1, isImportant: -1, createdAt: -1 });

announcementSchema.virtual("excerpt").get(function () {
  return this.content.length > 110
    ? `${this.content.slice(0, 110)}...`
    : this.content;
});

announcementSchema.statics.visibleFilter = function (user) {
  if (user.role === "Employee") {
    return {
      status: "published",
      audience: { $in: ["All employees", user.department] },
    };
  }
  return { $or: [{ status: "published" }, { author: user._id }] };
};

announcementSchema.set("toJSON", jsonOptions());

module.exports = mongoose.model("Announcement", announcementSchema);
