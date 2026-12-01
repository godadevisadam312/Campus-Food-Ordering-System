'use strict';

const BaseModel = require('./BaseModel');

class Category extends BaseModel {
  static table = 'categories';
  static primaryKey = 'category_id';

  // CREATE a category.
  static async create({ name }) {
    const result = await this.run('INSERT INTO categories (name) VALUES (?)', [name]);
    return this.find(result.insertId);
  }

  // UPDATE a category name.
  static async update(id, { name }) {
    await this.run('UPDATE categories SET name = ? WHERE category_id = ?', [name, id]);
    return this.find(id);
  }
}

module.exports = Category;
