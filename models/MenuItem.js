'use strict';

const BaseModel = require('./BaseModel');

class MenuItem extends BaseModel {
  static table = 'menu_items';
  static primaryKey = 'item_id';

  // READ with category name and optional filters (category, availability).
  static async withCategory({ categoryId = null, availableOnly = false } = {}) {
    const where = [];
    const params = [];
    if (categoryId) { where.push('m.category_id = ?'); params.push(categoryId); }
    if (availableOnly) { where.push('m.is_available = 1'); }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const rows = await this.run(
      `SELECT m.item_id, m.category_id, m.name, m.description, m.price, m.is_available,
              c.name AS category
       FROM menu_items m
       JOIN categories c ON c.category_id = m.category_id
       ${whereSql}
       ORDER BY m.is_available DESC, m.item_id`,
      params
    );
    return this.hydrateAll(rows);
  }

  // READ a set of items by id (used to build the cart).
  static async findByIds(ids) {
    if (!ids.length) return [];
    const placeholders = ids.map(() => '?').join(',');
    const rows = await this.run(
      `SELECT item_id, name, price FROM menu_items WHERE item_id IN (${placeholders})`,
      ids
    );
    return this.hydrateAll(rows);
  }

  // CREATE a menu item.
  static async create({ category_id, name, description, price, is_available = 1 }) {
    const result = await this.run(
      'INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES (?, ?, ?, ?, ?)',
      [category_id, name, description, price, is_available]
    );
    return this.find(result.insertId);
  }

  // UPDATE a menu item.
  static async update(id, { category_id, name, description, price, is_available }) {
    await this.run(
      'UPDATE menu_items SET category_id = ?, name = ?, description = ?, price = ?, is_available = ? WHERE item_id = ?',
      [category_id, name, description, price, is_available, id]
    );
    return this.find(id);
  }

  // UPDATE availability only (quick toggle).
  static async setAvailability(id, available) {
    await this.run('UPDATE menu_items SET is_available = ? WHERE item_id = ?', [available ? 1 : 0, id]);
  }

  available() {
    return this.is_available === 1;
  }
}

module.exports = MenuItem;
