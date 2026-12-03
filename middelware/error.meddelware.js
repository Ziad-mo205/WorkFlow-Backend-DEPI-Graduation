const custom_error = (err, req, res, next) => {
  console.error(err);
  const code = err.statusCode || 500;
  return res.status(code).json({
    status: code,
    message: err.message || "server down",
    data: null,
  });
};

module.exports = custom_error;