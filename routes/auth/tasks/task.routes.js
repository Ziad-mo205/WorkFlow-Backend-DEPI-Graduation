const router = require("express").Router();
const c = require("../../controllers/task.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const {
  validate,
  validateObjectId,
} = require("../../middleware/validate.middleware");
const v = require("../../validators/task.validator");

router.use(protect);
router.param("id", validateObjectId);

router.get("/", c.list);
router.post("/", authorize("task:create"), validate(v.createTask), c.create);
router.get("/:id", c.getOne);
router.patch(
  "/:id",
  authorize("task:update"),
  validate(v.updateTask),
  c.update,
);
router.patch("/:id/progress", validate(v.progress), c.progress);
router.post("/:id/comments", validate(v.comment), c.addComment);
router.delete("/:id", authorize("task:delete"), c.remove);

module.exports = router;
