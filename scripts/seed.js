const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { nodeEnv } = require("../config/env");
const connectdb = require("../config/db");
const User = require("../model/user.model");
const Project = require("../model/project.model");
const Task = require("../model/task.model");
const Counter = require("../model/counter.model");
const { nextTaskCode } = require("../services/code.service");
const { DAY, startOfToday } = require("../utils/dates");

const inDays = (n) => new Date(startOfToday().getTime() + n * DAY);

const run = async () => {
  if (nodeEnv === "production")
    throw new Error("Refusing to seed in production.");
  await connectdb();

  if ((await User.countDocuments()) > 0) {
    if (!process.argv.includes("--reset")) {
      console.log(
        "The database is not empty. Run `npm run seed -- --reset` to wipe it and seed again.",
      );
      return;
    }
    await Promise.all(
      [User, Project, Task, Counter].map((m) => m.deleteMany({})),
    );
  }

  const adminPassword = await bcrypt.hash("Admin1234!", 10);
  const managerPassword = await bcrypt.hash("Manager1234!", 10);
  const employeePassword = await bcrypt.hash("Employee1234!", 10);

  const [admin, manager, sara, ahmed, mona, laila] = await User.create([
    {
      name: "Nour Hassan",
      email: "admin@workflow.com",
      password: adminPassword,
      role: "Admin",
      jobTitle: "System Administrator",
    },
    {
      name: "Omar Khaled",
      email: "manager@workflow.com",
      password: managerPassword,
      role: "Manager",
      jobTitle: "Project Manager",
    },
    {
      name: "Sara Mostafa",
      email: "employee@workflow.com",
      password: employeePassword,
      jobTitle: "Frontend Developer",
    },
    {
      name: "Ahmed Youssef",
      email: "ahmed@workflow.com",
      password: employeePassword,
      jobTitle: "UI Designer",
    },
    {
      name: "Mona Adel",
      email: "mona@workflow.com",
      password: employeePassword,
      jobTitle: "Backend Developer",
    },
    {
      name: "Laila Tarek",
      email: "laila@workflow.com",
      password: employeePassword,
      jobTitle: "QA Engineer",
    },
  ]);

  const projects = await Project.create([
    {
      name: "Docan Shop",
      description: "E-commerce storefront with catalog, cart and checkout.",
      priority: "High",
      manager: manager._id,
      members: [manager._id, sara._id, ahmed._id],
      startDate: inDays(-40),
      dueDate: inDays(25),
      createdBy: admin._id,
    },
    {
      name: "HR Portal",
      description: "Leave and employee management portal.",
      manager: manager._id,
      members: [manager._id, sara._id, laila._id],
      startDate: inDays(-20),
      dueDate: inDays(12),
      createdBy: admin._id,
    },
    {
      name: "Nile Pay",
      description: "Payments integration.",
      priority: "Urgent",
      manager: manager._id,
      members: [manager._id, mona._id],
      startDate: inDays(-10),
      dueDate: inDays(40),
      createdBy: admin._id,
    },
  ]);

  const tasks = [
    ["Product page layout", 0, sara, "High", "In Progress", 3],
    ["Cart & checkout flow", 0, ahmed, "Urgent", "Review", -2],
    ["Search & filters", 0, sara, "High", "To Do", 10],
    ["Leave form validation", 1, sara, "Medium", "To Do", 5],
    ["Dashboard charts", 1, sara, "Low", "In Progress", 4],
    ["QA pass on forms", 1, laila, "Medium", "Review", 2],
    ["Payment API review", 2, mona, "High", "In Progress", -1],
    ["Style guide document", 0, ahmed, "Low", "Completed", -5, -1],
    ["Footer links", 0, sara, "Low", "Completed", -8, -9],
    ["Responsive navbar", 0, sara, "Medium", "Completed", -6, -3],
  ];
  for (const [title, p, assignee, priority, status, due, doneIn] of tasks) {
    const task = await Task.create({
      code: await nextTaskCode(),
      title,
      project: projects[p]._id,
      assignee: assignee._id,
      priority,
      status,
      dueDate: inDays(due),
      createdBy: manager._id,
    });
    if (status === "Completed")
      await Task.updateOne({ _id: task._id }, { completedAt: inDays(doneIn) });
  }

  console.log("Seed done. Demo logins:");
  console.log("  Admin    admin@workflow.com    / Admin1234");
  console.log("  Manager  manager@workflow.com  / Manager1234");
  console.log("  Employee employee@workflow.com / Employee1234");
  console.log("\nIDs for testing:");
  projects.forEach((p) => console.log(`  project  ${p.name}: ${p.id}`));
  [sara, ahmed, mona, laila].forEach((u) =>
    console.log(`  employee ${u.name}: ${u.id}`),
  );
};

run()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
