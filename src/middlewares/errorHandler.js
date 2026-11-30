
import ApiResponse from '../utils/apiResponse.js';

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  return ApiResponse.error(
    res,
    statusCode,
    message,
    err.errors || (
      process.env.NODE_ENV === 'development'
        ? [{ stack: err.stack }]
        : null
    )
  );
};

export default errorHandler;
