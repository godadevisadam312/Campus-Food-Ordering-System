'use strict';

const db = require('../config/db');

// Base class for all models. It provides the shared data access
// behaviour (generic CRUD helpers) that every concrete model inherits,
// which demonstrates encapsulation and reuse through inheritance.
// Subclasses set the static `table` and `primaryKey` fields and may add
// their own domain specific methods.
class BaseModel {
  constructor(row = {}) {
    Object.assign(this, row);
  }

  static hydrate(row) {
    return row ? new this(row) : null;
  }

  static hydrateAll(rows) {
    return rows.map((row) => new this(row));
  }

  // Run a parameterised query against the shared pool.
  static async run(sql, params = []) {
    const [rows] = await db.pool.execute(sql, params);
    return rows;
  }

  // READ: all rows.
  static async all() {
    const rows = await this.run(`SELECT * FROM ${this.table} ORDER BY ${this.primaryKey}`);
    return this.hydrateAll(rows);
  }

  // READ: one row by primary key.
  static async find(id) {
    const rows = await this.run(
      `SELECT * FROM ${this.table} WHERE ${this.primaryKey} = ?`,
      [id]
    );
    return this.hydrate(rows[0]);
  }

  // DELETE: one row by primary key.
  static async destroy(id) {
    await this.run(`DELETE FROM ${this.table} WHERE ${this.primaryKey} = ?`, [id]);
  }
}

module.exports = BaseModel;
