'use strict';

const BaseModel = require('./BaseModel');
const db = require('../config/db');

const STEP_INDEX = { received: 0, preparing: 1, ready: 2, collected: 2 };

class Order extends BaseModel {
  static table = 'orders';
  static primaryKey = 'order_id';

  // CREATE an order with its line items and payment inside one transaction.
  // This is the main write path of the application and keeps the three
  // related inserts consistent.
  static async place({ userId, outlet, slot, method, lines, total }) {
    const conn = await db.pool.getConnection();
    try {
      const ref = 'CE-' + Math.floor(10000 + Math.random() * 89999);
      const payStatus = method === 'counter' ? 'pending' : 'completed';

      await conn.beginTransaction();

      const [orderResult] = await conn.execute(
        'INSERT INTO orders (order_ref, user_id, outlet, pickup_slot, status, total) VALUES (?, ?, ?, ?, ?, ?)',
        [ref, userId, outlet, slot, 'received', total]
      );
      const orderId = orderResult.insertId;

      for (const line of lines) {
        await conn.execute(
          'INSERT INTO order_items (order_id, item_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)',
          [orderId, line.itemId, line.qty, line.unit, line.line]
        );
      }

      await conn.execute(
        'INSERT INTO payments (order_id, method, amount, status) VALUES (?, ?, ?, ?)',
        [orderId, method, total, payStatus]
      );

      if (method === 'campus_card') {
        await conn.execute(
          'UPDATE users SET card_balance = card_balance - ? WHERE user_id = ?',
          [total, userId]
        );
      }

      await conn.commit();
      return ref;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  // READ all orders for one user, with item counts.
  static async forUser(userId) {
    const rows = await this.run(
      `SELECT o.order_ref, o.outlet, o.status, o.total, o.pickup_slot, o.created_at,
              COUNT(oi.order_item_id) AS item_count
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.order_id
       WHERE o.user_id = ?
       GROUP BY o.order_id
       ORDER BY o.created_at DESC, o.order_id DESC`,
      [userId]
    );
    return rows;
  }

  // READ the active order queue for staff (not yet collected).
  static async queue() {
    const rows = await this.run(
      `SELECT o.order_id, o.order_ref, o.status, o.total, o.pickup_slot, o.created_at,
              u.full_name,
              COUNT(oi.order_item_id) AS item_count
       FROM orders o
       JOIN users u ON u.user_id = o.user_id
       LEFT JOIN order_items oi ON oi.order_id = o.order_id
       WHERE o.status <> 'collected'
       GROUP BY o.order_id
       ORDER BY FIELD(o.status, 'received','preparing','ready'), o.created_at`,
      []
    );
    return rows;
  }

  // READ a full order by reference, with the customer name.
  static async byRef(ref) {
    const rows = await this.run(
      `SELECT o.order_id, o.order_ref, o.outlet, o.pickup_slot, o.status, o.total, o.created_at,
              u.full_name
       FROM orders o
       JOIN users u ON u.user_id = o.user_id
       WHERE o.order_ref = ?`,
      [ref]
    );
    return this.hydrate(rows[0]);
  }

  static async items(orderId) {
    return this.run(
      `SELECT mi.name, oi.quantity, oi.line_total
       FROM order_items oi
       JOIN menu_items mi ON mi.item_id = oi.item_id
       WHERE oi.order_id = ?`,
      [orderId]
    );
  }

  static async payment(orderId) {
    const rows = await this.run('SELECT method, amount, status FROM payments WHERE order_id = ?', [orderId]);
    return rows[0] || null;
  }

  // UPDATE the status of an order (used by staff).
  static async setStatus(orderId, status) {
    await this.run('UPDATE orders SET status = ? WHERE order_id = ?', [status, orderId]);
  }

  static stepIndex(status) {
    return STEP_INDEX[status] != null ? STEP_INDEX[status] : 0;
  }
}

module.exports = Order;
