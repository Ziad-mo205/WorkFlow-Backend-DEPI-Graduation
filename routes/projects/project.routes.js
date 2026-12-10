const router = require("express").Router();
const projects = require("../../controllers/projects");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const {
  validate,
  validateObjectId,
} = require("../../middleware/validate.middleware");
const createProjectSchema = require("../../validators/projects/create-project.validator");
const updateProjectSchema = require("../../validators/projects/update-project.validator");

router.use(protect);
router.param("id", validateObjectId);

router.get("/", authorize("project:read"), projects.getAllProjects);
router.post(
  "/",
  authorize("project:create"),
  validate(createProjectSchema),
  projects.createProject,
);
router.get("/:id", authorize("project:read"), projects.getProject);
router.put(
  "/:id",
  authorize("project:update"),
  validate(updateProjectSchema),
  projects.updateProject,
);
router.patch(
  "/:id",
  authorize("project:update"),
  validate(updateProjectSchema),
  projects.updateProject,
);
router.delete("/:id", authorize("project:delete"), projects.deleteProject);

module.exports = router;