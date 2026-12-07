const router = require("express").Router();

router.get("/health", (req, res) =>
  res.json({
    status: 200,
    message: "OK",
    data: { uptime: Math.round(process.uptime()) },
  }),
);

router.use("/auth", require("./auth/auth.routes"));
router.use("/dashboard", require("./dashboard/dashboard.routes"));
router.use("/projects", require("./projects/project.routes"));
router.use("/tasks", require("./tasks/task.routes"));

module.exports = router;
