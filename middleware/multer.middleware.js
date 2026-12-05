const multer = require("multer");
const ApiError = require("../utils/ApiError");

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    return cb(new ApiError(400, "Use a PNG, JPG, or WebP image."));
  },
});

module.exports = upload;
