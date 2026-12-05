const mongoose = require("mongoose");
const Project = require("../../model/project.model.js");

const getAllProjects = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    let query = Project.find(filter).sort({ createdAt: -1 });

    if (mongoose.models.User) {
      query = query
        .populate("manager", "-password")
        .populate("members", "-password");
    }

    const projects = await query;

    return res.status(200).json({
      status: 200,
      message: "Projects fetched successfully",
      data: projects,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

module.exports = getAllProjects;