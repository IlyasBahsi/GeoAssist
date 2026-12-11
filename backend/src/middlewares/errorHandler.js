function errorHandler(error, _request, response, _next) {
  console.error(error);
  const requestedStatus = error.statusCode || error.status || 500;
  const statusCode =
    Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus < 600
      ? requestedStatus
      : 500;
  const message =
    statusCode < 500 && error.message ? error.message : 'Internal server error';

  response.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
