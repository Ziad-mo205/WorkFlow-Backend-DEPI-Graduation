const PERMISSIONS = {
  "dashboard:manager": ["Admin", "Manager"],

  "project:create": ["Admin", "Manager"],

  "task:read": ["Admin", "Manager"],
  "task:create": ["Admin", "Manager"],
  "task:update": ["Admin", "Manager"],
  "task:delete": ["Admin", "Manager"],
};

const can = (user, permission) =>
  (PERMISSIONS[permission] || []).includes(user.role);

const permissionsFor = (role) =>
  Object.keys(PERMISSIONS).filter((permission) =>
    PERMISSIONS[permission].includes(role),
  );

module.exports = { PERMISSIONS, can, permissionsFor };
