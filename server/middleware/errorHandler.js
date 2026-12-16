function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;

  if (error.name === "ValidationError" || error.name === "CastError") {
    statusCode = 400;
  }

  if (error.code === 11000) {
    statusCode = 409;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  const message =
    statusCode >= 500 ? "Something went wrong on the server." : error.message;

  res.status(statusCode).json({
    error: { message },
  });
}

module.exports = errorHandler;