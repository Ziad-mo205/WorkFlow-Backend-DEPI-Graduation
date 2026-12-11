const router = require("express").Router();
const c = require("../../controllers/leaves/leave.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const { validateObjectId } = require("../../middleware/validate.middleware");

router.use(protect);
router.param("id", validateObjectId);

router.get("/", c.list);
router.post("/", c.create);
router.get("/:id", c.getOne);
router.patch("/:id/review", authorize("leave:review"), c.review);
router.delete("/:id", c.cancel);

module.exports = router;
