const mongoose = require("mongoose");
const Task = require("../../model/task.model.js");
const Project = require("../../model/project.model.js");
const updateProjectProgress = require("./update-progress.js");

const createProjectTask = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid project ID",
        data: null,
      });
    }

    const projectExists = await Project.findById(projectId);
    if (!projectExists) {
      return res.status(404).json({
        status: 404,
        message: "Project not found",
        data: null,
      });
    }

    const lastTask = await Task.findOne().sort({ createdAt: -1 });
    let nextNumber = 101;
    if (lastTask && lastTask.code && lastTask.code.includes("-")) {
      const parsed = Number(lastTask.code.split("-")[1]);
      if (!isNaN(parsed)) nextNumber = parsed + 1;
    }

    const { title, description, assignee, priority, status, dueDate } = req.body;

    const task = await Task.create({
      code: `WF-${nextNumber}`,
      title,
      description,
      project: projectId,
      assignee,
      priority,
      status,
      dueDate,
    });

    await updateProjectProgress(projectId);

    return res.status(201).json({
      status: 201,
      message: "Task added to project successfully",
      data: task,
    });
  } catch (error) {
    return res.status(400).json({
      status: 400,
      message: error.message,
      data: null,
    });
  }
};

module.exports = createProjectTask;