const logger = require('../logger');

function errorHandler(err, req, res, next) {
  logger.error(err);

  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(status).json({
    error: {
      message: message,
    },
  });
}

module.exports = errorHandler;
