const jwt = require('jsonwebtoken');

/**
 * Express middleware that requires a valid JWT in the `x-auth-token` header.
 *
 * On success, attaches the decoded `user` payload to `req.user` and calls
 * `next()`. On any failure, returns 401 with a JSON error body.
 */
module.exports = function (req, res, next) {
  const token = req.header('x-auth-token');

  if (!token) {
    return res
      .status(401)
      .json({ errors: [{ msg: 'No token, authorization denied' }] });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error('JWT_SECRET is not configured');
    return res
      .status(500)
      .json({ errors: [{ msg: 'Server misconfiguration' }] });
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded.user;
    return next();
  } catch (err) {
    return res
      .status(401)
      .json({ errors: [{ msg: 'Token is not valid' }] });
  }
};
