'use strict';

// Render check that replaces the database layer with an in-memory stub,
// so pages can be rendered and checked without a running MySQL server.
// Run with: npm run smoke

const db = require('../config/db');

const student = { user_id: 1, full_name: 'Aisha Khan', role: 'student', card_balance: 24.60, password_hash: 'x' };
const items = [
  { item_id: 1, category_id: 1, name: 'Grilled Chicken Rice Bowl', description: 'Chargrilled chicken', price: 5.80, is_available: 1, category: 'Hot meals' },
  { item_id: 2, category_id: 2, name: 'Halloumi & Veg Wrap', description: 'Grilled halloumi', price: 4.50, is_available: 1, category: 'Sandwiches & wraps' },
  { item_id: 5, category_id: 4, name: 'Fresh Orange Juice', description: 'Cold-pressed', price: 2.10, is_available: 1, category: 'Drinks' }
];
const categories = [
  { category_id: 1, name: 'Hot meals' },
  { category_id: 2, name: 'Sandwiches & wraps' },
  { category_id: 4, name: 'Drinks' }
];

db.pool = {
  execute: async (sql, params = []) => {
    if (sql.includes('FROM categories')) return [categories, []];
    if (sql.includes('WHERE item_id IN')) return [items.map((i) => ({ item_id: i.item_id, name: i.name, price: i.price })), []];
    if (sql.includes('FROM menu_items m')) return [items, []];
    if (sql.includes('FROM menu_items WHERE item_id')) return [[items[0]], []];
    if (sql.includes('FROM users WHERE user_id')) return [[student], []];
    if (sql.includes('COUNT(oi.order_item_id)') && sql.includes('WHERE o.user_id')) return [[{ order_ref: 'CE-20418', outlet: 'Main Campus Café', status: 'preparing', total: 12.40, pickup_slot: 'Today, 12:30', created_at: new Date(), item_count: 3 }], []];
    if (sql.includes("WHERE o.status <> 'collected'")) return [[{ order_id: 1, order_ref: 'CE-20418', status: 'preparing', total: 12.40, pickup_slot: 'Today, 12:30', created_at: new Date(), full_name: 'Aisha Khan', item_count: 3 }], []];
    if (sql.includes('JOIN users u ON') && sql.includes('WHERE o.order_ref')) return [[{ order_id: 1, order_ref: 'CE-20418', outlet: 'Main Campus Café', pickup_slot: 'Today, 12:30', status: 'preparing', total: 12.40, created_at: new Date(), full_name: 'Aisha Khan' }], []];
    if (sql.includes('FROM order_items oi')) return [[{ name: 'Grilled Chicken Rice Bowl', quantity: 1, line_total: 5.80 }], []];
    if (sql.includes('FROM payments')) return [[{ method: 'campus_card', amount: 12.40, status: 'completed' }], []];
    return [[], []];
  }
};

const request = require('supertest');
const app = require('../app');

function agentFor(role) {
  // Build a session cookie by signing in is complex; instead inject the user
  // through a tiny middleware mounted before the app for the test only.
  return request.agent(app);
}

(async () => {
  // Public page
  const checks = [];
  const anon = request(app);
  checks.push(['/login (anon)', (await anon.get('/login')).status === 200]);
  checks.push(['/menu redirects anon', (await anon.get('/menu')).status === 302]);

  // Authenticated pages via a test harness app that injects a session user.
  const express = require('express');
  const session = require('express-session');
  const path = require('path');

  function harness(role) {
    const a = express();
    a.set('view engine', 'pug');
    a.set('views', path.join(__dirname, '..', 'views'));
    a.use(express.urlencoded({ extended: false }));
    a.use(express.static(path.join(__dirname, '..', 'public')));
    a.use(session({ secret: 't', resave: false, saveUninitialized: true }));
    a.locals.money = (n) => '£' + Number(n || 0).toFixed(2);
    a.use((req, res, next) => {
      req.session.user = { id: 1, name: 'Aisha Khan', role, initials: 'AK' };
      req.session.cart = [{ itemId: 1, qty: 1 }];
      req.session.slot = '12:30';
      req.session.payMethod = 'campus_card';
      res.locals.currentUser = req.session.user;
      res.locals.cartCount = 1;
      res.locals.active = '';
      res.locals.showSearch = false;
      next();
    });
    a.use('/', require('../routes/menu'));
    a.use('/', require('../routes/cart'));
    a.use('/', require('../routes/checkout'));
    a.use('/', require('../routes/orders'));
    a.use('/staff', require('../routes/staff'));
    a.use('/admin', require('../routes/admin'));
    a.use((err, req, res, next) => { console.error(err); res.status(500).send('err'); });
    return request(a);
  }

  const s = harness('student');
  checks.push(['/menu', (await s.get('/menu')).status === 200]);
  checks.push(['/cart', (await s.get('/cart')).status === 200]);
  checks.push(['/checkout', (await s.get('/checkout')).status === 200]);
  checks.push(['/orders', (await s.get('/orders')).status === 200]);
  checks.push(['/orders/CE-20418', (await s.get('/orders/CE-20418')).status === 200]);

  const st = harness('staff');
  checks.push(['/staff', (await st.get('/staff')).status === 200]);

  const ad = harness('admin');
  checks.push(['/admin', (await ad.get('/admin')).status === 200]);
  checks.push(['/admin/items/new', (await ad.get('/admin/items/new')).status === 200]);
  checks.push(['/admin/items/1/edit', (await ad.get('/admin/items/1/edit')).status === 200]);

  let failed = 0;
  for (const [name, ok] of checks) {
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  }
  console.log(failed === 0 ? '\nAll routes rendered successfully.' : `\n${failed} check(s) failed.`);
  process.exit(failed === 0 ? 0 : 1);
})();
