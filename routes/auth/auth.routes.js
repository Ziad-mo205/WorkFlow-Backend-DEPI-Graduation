const router = require("express").Router();
const auth = require("../../controllers/auth");
const { validate } = require("../../middleware/validate.middleware");
const { protect } = require("../../middleware/auth.middleware");
const loginSchema = require("../../validators/auth/login.validator");

router.post("/login", validate(loginSchema), auth.login);
router.get("/me", protect, auth.me);

module.exports = router;
