'use strict';

const Order = require('../models/Order');

class OrderController {
  // READ the current user's order history.
  static async list(req, res, next) {
    try {
      const orders = await Order.forUser(req.session.user.id);
      res.render('orders', { title: 'Your orders', active: 'orders', orders });
    } catch (err) { next(err); }
  }

  // READ one order and show its confirmation and status.
  static async show(req, res, next) {
    try {
      const order = await Order.byRef(req.params.ref);
      if (!order) {
        return res.status(404).render('error', { title: 'Order not found', message: 'No order matches that reference.' });
      }
      const items = await Order.items(order.order_id);
      const payment = await Order.payment(order.order_id);

      res.render('confirmation', {
        title: 'Order confirmed',
        active: 'orders',
        order,
        items,
        payment,
        stepIndex: Order.stepIndex(order.status),
        firstName: (order.full_name || '').split(' ')[0]
      });
    } catch (err) { next(err); }
  }
}

module.exports = OrderController;
