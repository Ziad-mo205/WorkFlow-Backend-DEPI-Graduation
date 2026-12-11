const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jsonOptions = require("./json.options");
const { ROLES, USER_STATUSES } = require("../config/constants");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "Employee" },
    status: { type: String, enum: USER_STATUSES, default: "Active" },
    jobTitle: { type: String, trim: true, maxlength: 80, default: "" },
    department: { type: String, trim: true, maxlength: 80, default: "" },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    language: { type: String, enum: ["English", "Arabic"], default: "English" },
    timeZone: { type: String, enum: ["Africa/Cairo", "UTC"], default: "Africa/Cairo" },
    appearance: { type: String, enum: ["light", "dark"], default: "light" },
    taskAlerts: { type: Boolean, default: true },
    deadlineAlerts: { type: Boolean, default: true },
    leaveAlerts: { type: Boolean, default: true },
    avatar: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    passwordChangedAt: Date,
  },
  { timestamps: true },
);

userSchema.index({ role: 1, status: 1 });

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.changedPasswordAfter = function (issuedAt) {
  return (
    Boolean(this.passwordChangedAt) &&
    Math.floor(this.passwordChangedAt.getTime() / 1000) > issuedAt
  );
};

userSchema.virtual("initials").get(function () {
  return (this.name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
});

userSchema.set("toJSON", jsonOptions(["password", "passwordChangedAt"]));

module.exports = mongoose.model("User", userSchema);
