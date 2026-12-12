// Only let logged-in users through
function isAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/log-in');
}

// Only let admins through
function isAdmin(req, res, next) {
  if (req.isAuthenticated() && req.user.is_admin) return next();
  res.status(403).render('error', {
    title: 'Not allowed',
    message: 'Only admins can do that.',
  });
}

module.exports = { isAuth, isAdmin };
