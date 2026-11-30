
class ApiResponse {
  static success(res, statusCode = 200, message = 'Success', data = null, pagination = null) {
    const payload = {
      success: true,
      statusCode,
      message,
      data
    };

    if (pagination) {
      payload.pagination = pagination;
    }

    return res.status(statusCode).json(payload);
  }

  static error(res, statusCode = 500, message = 'Internal Server Error', errors = null) {
    const payload = {
      success: false,
      statusCode,
      message
    };

    if (errors) {
      payload.errors = errors;
    }

    return res.status(statusCode).json(payload);
  }
}

export default ApiResponse;
