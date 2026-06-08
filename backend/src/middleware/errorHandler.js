/**
 * Custom middleware: Handles 404 (Not Found) routes.
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Resource Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Custom middleware: Global Error Handler.
 * Catches all operational and database exceptions passed down the stack.
 */
export const errorHandler = (err, req, res, next) => {
  // Log full stack trace in development mode
  console.error(err.stack || err);

  // If status is still 200, default it to 500 (Internal Server Error)
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Mongoose Bad ID (Cast Error) mapping
  let message = err.message || 'Internal Server Error';
  if (err.name === 'CastError') {
    res.status(404);
    message = `Resource not found with ID: ${err.value}`;
  }

  // Mongoose duplicate unique key errors (e.g. duplicate phone numbers)
  if (err.code === 11000) {
    res.status(400);
    message = 'Duplicate field value entered';
  }

  res.status(res.statusCode === 200 ? statusCode : res.statusCode).json({
    success: false,
    error: message
  });
};
