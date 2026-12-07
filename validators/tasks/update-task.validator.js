const { z } = require("../common");
const fields = require("./task.fields");

module.exports = z.object(fields).partial();
