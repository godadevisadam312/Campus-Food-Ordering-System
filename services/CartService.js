'use strict';

const MenuItem = require('../models/MenuItem');

// The cart lives in the session as a list of { itemId, qty } records.
// This service turns that list into priced cart lines by reading the
// current item details from the database.
class CartService {
  static async details(cart) {
    const empty = { lines: [], subtotal: 0, count: 0 };
    if (!cart || cart.length === 0) return empty;

    const ids = cart.map((c) => c.itemId);
    const items = await MenuItem.findByIds(ids);
    const byId = {};
    items.forEach((item) => { byId[item.item_id] = item; });

    const lines = [];
    for (const entry of cart) {
      const item = byId[entry.itemId];
      if (!item) continue;
      const unit = Number(item.price);
      lines.push({ itemId: entry.itemId, name: item.name, qty: entry.qty, unit, line: unit * entry.qty });
    }

    const subtotal = lines.reduce((sum, l) => sum + l.line, 0);
    const count = cart.reduce((sum, c) => sum + c.qty, 0);
    return { lines, subtotal, count };
  }
}

module.exports = CartService;
