const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Error Stack:', err.stack);
  
  const statusCode = err.statusCode || err.status || 500;
  
  res.status(statusCode).json({
    error: err.message || 'An unexpected error occurred on the server',
    status: statusCode
  });
};

module.exports = errorHandler;
