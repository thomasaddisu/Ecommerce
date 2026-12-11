/* eslint-disable no-unused-vars */
export function errorHandler(err, req, res, next) {
  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Resource already exists' });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: err.errors?.[0]?.message || 'Validation failed' });
  }

  const status = err.status || err.statusCode || 500;
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Something went wrong!'
    : err.message || 'Something went wrong!';

  return res.status(status).json({ error: message });
}
/* eslint-enable no-unused-vars */

