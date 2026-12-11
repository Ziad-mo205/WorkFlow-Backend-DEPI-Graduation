const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.resolve(__dirname, "../.env.demo-accounts"), quiet: true });
const { nodeEnv } = require("../config/env");
const connectdb = require("../config/db");
const User = require("../model/user.model");
const validatePassword = require("../utils/password");

async function seedAuthUsers() {
  if (nodeEnv === "production") throw new Error("Demo accounts are only for development/testing.");
  const accounts = [
    { name: "Admin", email: "admin@example.com", role: "Admin", jobTitle: "System Administrator", department: "IT", password: process.env.DEMO_ADMIN_PASSWORD },
    { name: "Manager", email: "manager@example.com", role: "Manager", jobTitle: "Project Manager", department: "Delivery", password: process.env.DEMO_MANAGER_PASSWORD },
  ];
  await connectdb();
  for (const account of accounts) {
    const existing = await User.findOne({ email: account.email });
    if (existing) {
      if (existing.role !== account.role) throw new Error(`Existing account has a different role: ${account.email}. No changes made to it.`);
      console.log(`Already exists; unchanged: ${account.email} (${account.role})`);
      continue;
    }
    validatePassword(account.password);
    await User.create({ ...account, password: await bcrypt.hash(account.password, 10) });
    console.log(`Created: ${account.email} (${account.role})`);
  }
}

if (require.main === module) {
  seedAuthUsers().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  }).finally(() => mongoose.disconnect());
}

module.exports = seedAuthUsers;
