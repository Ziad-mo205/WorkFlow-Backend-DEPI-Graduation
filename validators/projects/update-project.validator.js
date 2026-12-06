const { z } = require("../common");
const { fields, datesOk, datesError } = require("./project.fields");

module.exports = z.object(fields).partial().refine(datesOk, datesError);
