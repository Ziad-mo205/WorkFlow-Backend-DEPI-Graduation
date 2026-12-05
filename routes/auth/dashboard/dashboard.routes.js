const router = require("express").Router();
const c = require("../../controllers/dashboard.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");

router.use(protect);

router.get("/employee", c.employee);
router.get("/manager", authorize("dashboard:manager"), c.manager);
router.get("/admin", authorize("dashboard:admin"), c.admin);

module.exports = router;
