'use strict';

const bcrypt = require('bcryptjs');
const User = require('../models/User');

function dashboardFor(role) {
  if (role === 'admin') return '/admin';
  if (role === 'staff') return '/staff';
  return '/menu';
}

class AuthController {
  static showLogin(req, res) {
    const mode = req.query.mode === 'register' ? 'register' : 'login';
    res.render('login', { title: 'Welcome back', mode, error: null });
  }

  // CREATE a new user account, then sign them in.
  static async register(req, res, next) {
    try {
      const { full_name, email, password, role } = req.body;
      if (!full_name || !email || !password) {
        return res.render('login', { title: 'Register', mode: 'register', error: 'All fields are required.' });
      }
      // Only Student and Staff accounts can be self-registered. Admin is a
      // fixed role that cannot be created through the public form.
      const chosenRole = role === 'staff' ? 'staff' : 'student';
      const existing = await User.findByEmail(email);
      if (existing) {
        return res.render('login', { title: 'Register', mode: 'register', error: 'An account with that email already exists.' });
      }
      const password_hash = await bcrypt.hash(password, 10);
      const user = await User.create({ full_name, email, password_hash, role: chosenRole });

      req.session.user = { id: user.user_id, name: user.full_name, role: user.role, initials: user.initials };
      res.redirect(dashboardFor(user.role));
    } catch (err) { next(err); }
  }

  // READ the user by email and verify the password.
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await User.findByEmail(email);
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.render('login', { title: 'Welcome back', mode: 'login', error: 'Email or password is incorrect.' });
      }
      req.session.user = { id: user.user_id, name: user.full_name, role: user.role, initials: user.initials };
      res.redirect(dashboardFor(user.role));
    } catch (err) { next(err); }
  }

  static logout(req, res) {
    req.session.destroy(() => res.redirect('/login'));
  }
}

module.exports = AuthController;
