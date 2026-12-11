const mongoose = require("mongoose");
const jsonOptions = require("./json.options");

const { ObjectId } = mongoose.Schema.Types;

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Announcement title is required."],
      trim: true,
      minlength: 3,
      maxlength: 150,
    },
    content: {
      type: String,
      required: [true, "Announcement content is required."],
      trim: true,
      maxlength: 5000,
    },
    isImportant: {
      type: Boolean,
      default: false,
    },
    department: {
      type: String,
      trim: true,
      default: "All",
    },
    author: {
      type: ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

announcementSchema.index({ isImportant: -1, createdAt: -1 });

announcementSchema.set("toJSON", jsonOptions());

module.exports = mongoose.model("Announcement", announcementSchema);