const router = require("express").Router();
const dashboard = require("../../controllers/dashboard");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");

router.use(protect);

router.get(
  "/manager",
  authorize("dashboard:manager"),
  dashboard.getManagerDashboard,
);

module.exports = router;
