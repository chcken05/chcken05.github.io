// Pages that need a login send you to the login page first
function requireLogin(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/log-in');
}

// The login and sign-up pages send you to your files if you're already logged in
function loggedOutOnly(req, res, next) {
  if (req.isAuthenticated()) return res.redirect('/');
  next();
}

module.exports = { requireLogin, loggedOutOnly };
