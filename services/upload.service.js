const cloudinary = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");

const uploadImage = (buffer, folder = "workflow/avatars") => {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new ApiError(503, "Image upload isn’t configured yet.");
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 400, height: 400, crop: "fill", gravity: "face" },
        ],
      },
      (error, result) =>
        error
          ? reject(error)
          : resolve({ url: result.secure_url, publicId: result.public_id }),
    );
    stream.end(buffer);
  });
};

const deleteImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary delete failed:", err.message);
  }
};

module.exports = { uploadImage, deleteImage };
