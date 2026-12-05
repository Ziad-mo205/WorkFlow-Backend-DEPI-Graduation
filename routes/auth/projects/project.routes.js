const router = require("express").Router();
const c = require("../../controllers/project.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const {
  validate,
  validateObjectId,
} = require("../../middleware/validate.middleware");
const v = require("../../validators/project.validator");

router.use(protect);
router.param("id", validateObjectId);

router.get("/", c.list);
router.post(
  "/",
  authorize("project:create"),
  validate(v.createProject),
  c.create,
);
router.get("/:id", c.getOne);
router.patch(
  "/:id",
  authorize("project:update"),
  validate(v.updateProject),
  c.update,
);
router.delete("/:id", authorize("project:delete"), c.remove);

module.exports = router;
