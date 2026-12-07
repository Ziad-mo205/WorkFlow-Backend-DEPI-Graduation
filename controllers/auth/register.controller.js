const User = require("../../model/user.model");
const bcrypt = require("bcryptjs");
const ApiError = require("../../utils/ApiError");
const { uploadImage, deleteImage } = require("../../services/upload.service");

const register = async (req, res, next) => {
  let image;
  let user;

  try {
    const { name, email, password, confirmPassword, jobTitle, department } = req.body || {};

    if (
      typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof password !== "string" || !password ||
      typeof jobTitle !== "string" || !jobTitle.trim() ||
      typeof department !== "string" || !department.trim()
    ) {
      throw new ApiError(400, "Please enter all required fields.");
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new ApiError(400, "Please enter a valid email.");
    }

    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      throw new ApiError(400, "Password must have at least 8 characters and no more than 72 bytes.");
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      throw new ApiError(400, "Passwords do not match.");
    }

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      throw new ApiError(409, "This email is already registered.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (req.file) {
      image = await uploadImage(req.file.buffer);
    }

    user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      jobTitle: jobTitle.trim(),
      department: department.trim(),
      role: "Employee",
      avatar: image,
    });

    return res.status(201).json({
      status: 201,
      message: "Account created. You can log in now.",
      data: null,
    });
  } catch (err) {
    if (image && !user) {
      try {
        await deleteImage(image.publicId);
      } catch (deleteError) {
        console.error("Could not remove uploaded image:", deleteError.message);
      }
    }
    next(err);
  }
};

module.exports = register;
