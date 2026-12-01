'use strict';

const User = require('../models/User');
const Order = require('../models/Order');
const CartService = require('../services/CartService');

class CheckoutController {
  static async index(req, res, next) {
    try {
      const cart = await CartService.details(req.session.cart);
      const user = await User.find(req.session.user.id);
      res.render('checkout', {
        title: 'Checkout',
        cart,
        slot: req.session.slot,
        payMethod: req.session.payMethod,
        balance: Number(user ? user.card_balance : 0),
        customerName: user ? user.full_name : req.session.user.name
      });
    } catch (err) { next(err); }
  }

  static method(req, res) {
    const allowed = ['campus_card', 'card', 'counter'];
    if (allowed.includes(req.params.m)) req.session.payMethod = req.params.m;
    res.redirect('/checkout');
  }

  // CREATE the order from the current cart.
  static async place(req, res, next) {
    try {
      const cart = await CartService.details(req.session.cart);
      if (cart.lines.length === 0) return res.redirect('/menu');

      const ref = await Order.place({
        userId: req.session.user.id,
        outlet: 'Main Campus Café',
        slot: 'Today, ' + (req.session.slot || '12:30'),
        method: req.session.payMethod || 'campus_card',
        lines: cart.lines,
        total: cart.subtotal
      });

      req.session.cart = [];
      res.redirect('/orders/' + ref);
    } catch (err) { next(err); }
  }
}

module.exports = CheckoutController;
