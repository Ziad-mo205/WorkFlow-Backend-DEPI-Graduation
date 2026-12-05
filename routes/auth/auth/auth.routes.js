const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("../../controllers/auth.controller");
const { validate } = require("../../middleware/validate.middleware");
const { protect } = require("../../middleware/auth.middleware");
const v = require("../../validators/auth.validator");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message: "Too many attempts. Try again in 15 minutes.",
    data: null,
  },
});

router.post("/signup", limiter, validate(v.signup), c.signup);
router.post("/login", limiter, validate(v.login), c.login);
router.get("/me", protect, c.me);
router.patch(
  "/password",
  protect,
  validate(v.changePassword),
  c.changePassword,
);

module.exports = router;
