const router = require("express").Router();
const auth = require("../../controllers/auth");
const { validate } = require("../../middleware/validate.middleware");
const { protect } = require("../../middleware/auth.middleware");
const upload = require("../../middleware/multer.middleware");
const loginSchema = require("../../validators/auth/login.validator");
const profile = require("../../controllers/auth/profile.controller");

router.post("/register", upload.single("image"), auth.register);
router.post("/login", validate(loginSchema), auth.login);
router.get("/me", protect, auth.me);
router.patch("/me", protect, upload.single("image"), profile.updateProfile);
router.patch("/change-password", protect, profile.changePassword);

module.exports = router;
