const jwt = require('jsonwebtoken');

// Put this before any route that that needs a logged-in user.
// The request must have the header "Authorization: Bearer <token>".
function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ errors: [{ msg: 'Please log in.' }] });
  }

  try {
    // verify() throws if the token was changed, signed with another secret, or has expired
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, username: payload.username };
    next();
  } catch {
    res.status(401).json({ errors: [{ msg: 'Your login is invalid or has expired. Please log in again.' }] });
  }
}

module.exports = requireAuth;
