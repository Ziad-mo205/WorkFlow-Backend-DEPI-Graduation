const bcrypt = require("bcryptjs");
const User = require("../../model/user.model");
const ApiError = require("../../utils/ApiError");
const validatePassword = require("../../utils/password");
const { uploadImage, deleteImage } = require("../../services/upload.service");
const { signToken, withPermissions } = require("../../services/auth.service");

exports.updateProfile = async (req, res, next) => {
  let image;
  let saved = false;

  try {
    const user = req.user;
    const { name, email, jobTitle, phone, language, timeZone, appearance } = req.body || {};
    if (typeof name !== "string" || !name.trim()) {
      throw new ApiError(400, "Please enter your full name.");
    }
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new ApiError(400, "Please enter a valid email.");
    }
    if ((jobTitle !== undefined && typeof jobTitle !== "string") ||
        (phone !== undefined && typeof phone !== "string")) {
      throw new ApiError(400, "Please enter valid profile details.");
    }

    user.name = name.trim();
    user.email = email.trim().toLowerCase();
    if (jobTitle !== undefined) user.jobTitle = jobTitle.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (language !== undefined) user.language = language;
    if (timeZone !== undefined) user.timeZone = timeZone;
    if (appearance !== undefined) user.appearance = appearance;
    for (const field of ["taskAlerts", "deadlineAlerts", "leaveAlerts"]) {
      const value = req.body[field];
      if (value === undefined) continue;
      if (value !== true && value !== false && value !== "true" && value !== "false") {
        throw new ApiError(400, "Please choose a valid notification setting.");
      }
      user[field] = value === true || value === "true";
    }
    await user.validate();
    const existingUser = await User.findOne({ email: user.email, _id: { $ne: user._id } });
    if (existingUser) throw new ApiError(409, "This email is already in use.");

    const oldImage = user.avatar?.publicId;
    if (req.file) {
      image = await uploadImage(req.file.buffer);
      user.avatar = image;
    }
    await user.save();
    saved = true;
    if (image && oldImage) {
      try {
        await deleteImage(oldImage);
      } catch {
        console.error("Could not remove the previous profile photo.");
      }
    }
    res.status(200).json({ message: "Profile saved.", data: withPermissions(user) });
  } catch (err) {
    if (image && !saved) {
      try {
        await deleteImage(image.publicId);
      } catch {
        console.error("Could not remove the unused profile photo.");
      }
    }
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { newPassword, confirmPassword } = req.body || {};
    validatePassword(newPassword);
    if (newPassword !== confirmPassword) {
      throw new ApiError(400, "Passwords do not match.");
    }
    const user = await User.findById(req.user.id).select("+password");
    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordChangedAt = new Date(Date.now() - 1000);
    await user.save();
    res.status(200).json({
      message: "Password updated.",
      data: { token: signToken(user), user: withPermissions(user) },
    });
  } catch (err) {
    next(err);
  }
};
