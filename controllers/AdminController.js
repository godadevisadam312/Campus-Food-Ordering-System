'use strict';

const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');

// Admin menu management. This controller provides the full set of CRUD
// operations over the menu, which is the core of the Sprint 4 brief.
class AdminController {
  // READ all menu items.
  static async index(req, res, next) {
    try {
      const items = await MenuItem.withCategory();
      const categories = await Category.all();
      const notice = req.query.err === 'inuse'
        ? 'That item cannot be deleted because it appears in an existing order. Set it to unavailable instead.'
        : null;
      res.render('admin/menu', { title: 'Manage menu', active: 'admin', items, categories, notice });
    } catch (err) { next(err); }
  }

  // READ the create form.
  static async newItem(req, res, next) {
    try {
      const categories = await Category.all();
      res.render('admin/item-form', { title: 'Add menu item', active: 'admin', categories, item: null });
    } catch (err) { next(err); }
  }

  // CREATE a menu item.
  static async create(req, res, next) {
    try {
      const { category_id, name, description, price, is_available } = req.body;
      await MenuItem.create({
        category_id: Number(category_id),
        name,
        description,
        price: Number(price),
        is_available: is_available ? 1 : 0
      });
      res.redirect('/admin');
    } catch (err) { next(err); }
  }

  // READ the edit form for one item.
  static async editItem(req, res, next) {
    try {
      const item = await MenuItem.find(Number(req.params.id));
      if (!item) return res.redirect('/admin');
      const categories = await Category.all();
      res.render('admin/item-form', { title: 'Edit menu item', active: 'admin', categories, item });
    } catch (err) { next(err); }
  }

  // UPDATE a menu item.
  static async update(req, res, next) {
    try {
      const { category_id, name, description, price, is_available } = req.body;
      await MenuItem.update(Number(req.params.id), {
        category_id: Number(category_id),
        name,
        description,
        price: Number(price),
        is_available: is_available ? 1 : 0
      });
      res.redirect('/admin');
    } catch (err) { next(err); }
  }

  // UPDATE availability only (quick toggle).
  static async toggle(req, res, next) {
    try {
      const item = await MenuItem.find(Number(req.params.id));
      if (item) await MenuItem.setAvailability(item.item_id, !item.available());
      res.redirect('/admin');
    } catch (err) { next(err); }
  }

  // DELETE a menu item.
  static async destroy(req, res, next) {
    try {
      await MenuItem.destroy(Number(req.params.id));
      res.redirect('/admin');
    } catch (err) {
      if (err && err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.redirect('/admin?err=inuse');
      }
      next(err);
    }
  }
}

module.exports = AdminController;
