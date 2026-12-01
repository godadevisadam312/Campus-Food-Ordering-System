'use strict';

const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');
const CartService = require('../services/CartService');

class MenuController {
  static async index(req, res, next) {
    try {
      const categories = await Category.all();
      const activeCat = req.query.cat ? Number(req.query.cat) : null;
      const availOnly = req.query.avail === '1';

      const items = await MenuItem.withCategory({ categoryId: activeCat, availableOnly: availOnly });
      const cart = await CartService.details(req.session.cart);

      res.render('menu', {
        title: 'Browse Menu',
        active: 'menu',
        showSearch: true,
        categories,
        items,
        activeCat,
        availOnly,
        cart
      });
    } catch (err) { next(err); }
  }
}

module.exports = MenuController;
