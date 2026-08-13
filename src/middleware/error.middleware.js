const ApiError = require("../utils/ApiError");

const errorHandler = (err, req, res, next) => {
  console.error(err);

  // Mongoose invalid ObjectId
  if (err.name === "CastError") {
    err = new ApiError(
      400,
      `Invalid ${err.path}: ${err.value}`
    );
  }

  // Duplicate MongoDB key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];

    err = new ApiError(
      409,
      `${field} already exists`
    );
  }

  // Mongoose validation
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map(
      (item) => item.message
    );

    err = new ApiError(
      400,
      "Validation failed",
      errors
    );
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    err = new ApiError(
      401,
      "Invalid authentication token"
    );
  }

  if (err.name === "TokenExpiredError") {
    err = new ApiError(
      401,
      "Authentication token has expired"
    );
  }

  // External AI API errors
  if (err.response?.data?.error) {
    return res.status(
      err.response.status || 502
    ).json({
      success: false,
      error: err.response.data.error,
    });
  }

  const statusCode =
    err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      err.message ||
      "Internal server error",

    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
      errors: err.errors,
    }),
  });
};

module.exports = errorHandler;