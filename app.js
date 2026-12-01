'use strict';

const path = require('path');
const express = require('express');
const session = require('express-session');
require('dotenv').config();

const app = express();

// View engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Core middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'campuseats-sprint4-secret',
  resave: false,
  saveUninitialized: false
}));

// Currency formatter available in every template.
app.locals.money = (n) => '£' + Number(n || 0).toFixed(2);

// Shared view state. The logged in user and a live cart count are made
// available to every template, including the navigation bar.
app.use((req, res, next) => {
  if (!req.session.cart) req.session.cart = [];
  if (!req.session.slot) req.session.slot = '12:30';
  if (!req.session.payMethod) req.session.payMethod = 'campus_card';

  res.locals.currentUser = req.session.user || null;
  res.locals.cartCount = req.session.cart.reduce((sum, c) => sum + c.qty, 0);
  res.locals.active = '';
  res.locals.showSearch = false;
  next();
});

// Routes
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/menu'));
app.use('/', require('./routes/cart'));
app.use('/', require('./routes/checkout'));
app.use('/', require('./routes/orders'));
app.use('/staff', require('./routes/staff'));
app.use('/admin', require('./routes/admin'));

// 404
app.use((req, res) => {
  res.status(404).render('error', { title: 'Not found', message: 'That page could not be found.' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    title: 'Something went wrong',
    message: 'The server could not complete your request. Check that the database is running and seeded.'
  });
});

module.exports = app;
