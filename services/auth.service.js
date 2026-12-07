const jwt = require("jsonwebtoken");
const { jwtSecret, jwtExpiresIn } = require("../config/env");
const { permissionsFor } = require("../config/permissions");

const signToken = (user) =>
  jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });

const withPermissions = (user) => ({
  ...user.toJSON(),
  permissions: permissionsFor(user.role),
});

module.exports = { signToken, withPermissions };
