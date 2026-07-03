/**
 * Success response helper
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Success message
 * @param {any} data - Payload data
 */
export const successResponse = (res, statusCode, message, data = null) => {
  const response = {
    status: 'success',
    message
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

/**
 * Error response helper (mainly used inside controllers if not using next(new AppError()))
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @param {any} errors - Validation errors or extra details
 */
export const errorResponse = (res, statusCode, message, errors = null) => {
  const response = {
    status: 'fail',
    message
  };

  if (errors !== null) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};
