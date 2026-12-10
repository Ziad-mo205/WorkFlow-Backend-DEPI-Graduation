const router = require("express").Router();
const c = require("../../controllers/leave.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const {
  validate,
  validateObjectId,
} = require("../../middleware/validate.middleware");
const v = require("../../validators/leave.validator");

router.use(protect);
router.param("id", validateObjectId);

router.get("/summary", c.summary);
router.get("/", c.list);
router.post("/", validate(v.createLeave), c.create);
router.get("/:id", c.getOne);
router.delete("/:id", c.cancel);
router.patch("/:id/approve", authorize("leave:review"), c.approve);
router.patch(
  "/:id/reject",
  authorize("leave:review"),
  validate(v.rejectLeave),
  c.reject,
);

module.exports = router;
