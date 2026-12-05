const Activity = require("../model/activity.model");

const logActivity = (actor, action, entityType, entityId) =>
  Activity.create({ actor, action, entityType, entityId }).catch((err) =>
    console.error("Activity log failed:", err.message),
  );

module.exports = { logActivity };
