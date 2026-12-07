const router = require("express").Router();
const projects = require("../../controllers/projects");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const { validate } = require("../../middleware/validate.middleware");
const createProjectSchema = require("../../validators/projects/create-project.validator");

router.use(protect);

router.post(
  "/",
  authorize("project:create"),
  validate(createProjectSchema),
  projects.createProject,
);

module.exports = router;
