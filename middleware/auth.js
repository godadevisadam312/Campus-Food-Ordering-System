'use strict';

// Access control middleware.
// requireLogin blocks anonymous users. requireRole restricts a route to
// one account role (student, staff or admin).

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (req.session.user.role !== role) {
      return res.status(403).render('error', {
        title: 'Access denied',
        message: 'Your account does not have permission to view that page.'
      });
    }
    next();
  };
}

module.exports = { requireLogin, requireRole };
