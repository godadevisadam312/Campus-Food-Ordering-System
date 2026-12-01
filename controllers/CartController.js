'use strict';

const CartService = require('../services/CartService');

function back(req, res, fallback) {
  res.redirect(req.get('Referer') || fallback || '/menu');
}

class CartController {
  static async index(req, res, next) {
    try {
      const cart = await CartService.details(req.session.cart);
      const slots = [
        { value: '12:30', label: '12:30', note: 'Ready slot' },
        { value: '12:45', label: '12:45', note: 'Busy' },
        { value: '13:00', label: '13:00', note: 'Open' }
      ];
      res.render('cart', { title: 'Your cart', cart, slots, slot: req.session.slot });
    } catch (err) { next(err); }
  }

  static add(req, res) {
    const id = Number(req.params.id);
    const line = req.session.cart.find((c) => c.itemId === id);
    if (line) line.qty += 1;
    else req.session.cart.push({ itemId: id, qty: 1 });
    back(req, res, '/menu');
  }

  static inc(req, res) {
    const id = Number(req.params.id);
    const line = req.session.cart.find((c) => c.itemId === id);
    if (line) line.qty += 1;
    back(req, res, '/cart');
  }

  static dec(req, res) {
    const id = Number(req.params.id);
    const line = req.session.cart.find((c) => c.itemId === id);
    if (line) {
      line.qty -= 1;
      if (line.qty <= 0) req.session.cart = req.session.cart.filter((c) => c.itemId !== id);
    }
    back(req, res, '/cart');
  }

  static remove(req, res) {
    const id = Number(req.params.id);
    req.session.cart = req.session.cart.filter((c) => c.itemId !== id);
    back(req, res, '/cart');
  }

  static slot(req, res) {
    req.session.slot = req.params.value;
    back(req, res, '/cart');
  }
}

module.exports = CartController;
