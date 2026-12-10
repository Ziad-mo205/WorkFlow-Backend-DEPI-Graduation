const router = require("express").Router();
const c = require("../../controllers/announcement.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const {
  validate,
  validateObjectId,
} = require("../../middleware/validate.middleware");
const v = require("../../validators/announcement.validator");

router.use(protect);
router.param("id", validateObjectId);

router.get("/", c.list);
router.post(
  "/",
  authorize("announcement:write"),
  validate(v.createAnnouncement),
  c.create,
);
router.get("/:id", c.getOne);
router.patch(
  "/:id",
  authorize("announcement:write"),
  validate(v.updateAnnouncement),
  c.update,
);
router.delete("/:id", authorize("announcement:write"), c.remove);

module.exports = router;
