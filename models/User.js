'use strict';

const BaseModel = require('./BaseModel');

class User extends BaseModel {
  static table = 'users';
  static primaryKey = 'user_id';

  static async findByEmail(email) {
    const rows = await this.run('SELECT * FROM users WHERE email = ?', [email]);
    return this.hydrate(rows[0]);
  }

  // CREATE a new account.
  static async create({ full_name, email, password_hash, role = 'student', card_balance = 0 }) {
    const result = await this.run(
      'INSERT INTO users (full_name, email, password_hash, role, card_balance) VALUES (?, ?, ?, ?, ?)',
      [full_name, email, password_hash, role, card_balance]
    );
    return this.find(result.insertId);
  }

  // UPDATE the campus card balance (used when paying by campus card).
  static async deductBalance(userId, amount) {
    await this.run('UPDATE users SET card_balance = card_balance - ? WHERE user_id = ?', [amount, userId]);
  }

  get initials() {
    return (this.full_name || '')
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}

module.exports = User;
