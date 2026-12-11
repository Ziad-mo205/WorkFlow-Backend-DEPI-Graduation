const cloudinary = require("cloudinary").v2;
const ApiError = require("../utils/ApiError");
require("../config/env");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadImage = (buffer) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new ApiError(503, "Photo upload is not configured yet.");
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "workflow/users", resource_type: "image" },
      (error, result) => {
        if (error) return reject(new ApiError(502, "Could not upload your photo. Please try again."));
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
};

const deleteImage = (publicId) => cloudinary.uploader.destroy(publicId);

module.exports = { uploadImage, deleteImage };
