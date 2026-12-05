const Counter = require("../model/counter.model");

const nextTaskCode = async () => {
  const counter = await Counter.findOneAndUpdate(
    { _id: "task" },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return `WF-${counter.seq}`;
};

module.exports = { nextTaskCode };
