'use strict';

const Order = require('../models/Order');

class StaffController {
  // READ the live order queue.
  static async dashboard(req, res, next) {
    try {
      const orders = await Order.queue();
      res.render('staff/dashboard', { title: 'Order queue', active: 'staff', orders });
    } catch (err) { next(err); }
  }

  // UPDATE an order's status.
  static async updateStatus(req, res, next) {
    try {
      const allowed = ['received', 'preparing', 'ready', 'collected'];
      const status = req.body.status;
      if (allowed.includes(status)) {
        await Order.setStatus(Number(req.params.id), status);
      }
      res.redirect('/staff');
    } catch (err) { next(err); }
  }
}

module.exports = StaffController;
