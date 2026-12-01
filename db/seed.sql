-- ============================================================
-- CampusEats - Sprint 4 seed data
-- Run after schema.sql.
--
-- Demo accounts (all passwords shown for the demo only):
--   student : aisha.khan@university.ac.uk  / password123
--   staff   : david.okoro@university.ac.uk / staff123
--   admin   : admin@university.ac.uk       / admin123
-- Passwords are stored as bcrypt hashes.
-- ============================================================

USE campuseats;

INSERT INTO users (full_name, email, password_hash, role, card_balance) VALUES
('Aisha Khan',   'aisha.khan@university.ac.uk',  '$2a$10$RMHsUC4lFxMQtZuiMmlfYuJ6R9dS9uA5nkCd2mMSKsa.wh3/L6YRu', 'student', 24.60),
('David Okoro',  'david.okoro@university.ac.uk', '$2a$10$ZTq/eMhP7H/u.wCszJEDveKfc7mySMX3PvtbuYCM69tV/eJKm3drK', 'staff',    0.00),
('System Admin', 'admin@university.ac.uk',       '$2a$10$5Z473L7BTJwbT9QaMboeruHWneGug61A4vNPArzzzbnSF69eMXdJK', 'admin',    0.00);

INSERT INTO categories (name) VALUES
('Hot meals'),
('Sandwiches & wraps'),
('Snacks'),
('Drinks'),
('Desserts');

INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES
(1, 'Grilled Chicken Rice Bowl', 'Chargrilled chicken, rice, salad, house sauce', 5.80, 1),
(2, 'Halloumi & Veg Wrap',       'Grilled halloumi, roast veg, hummus, spinach', 4.50, 1),
(1, 'Margherita Pizza Slice',    'Stone-baked, tomato, mozzarella, basil',       3.20, 1),
(1, 'Beef Lasagne',              'Slow-cooked beef ragu, bechamel, herbs',       5.40, 0),
(4, 'Fresh Orange Juice',        'Cold-pressed, 330ml, no added sugar',          2.10, 1),
(5, 'Chocolate Brownie',         'Warm, gooey, served with a dusting of cocoa',  2.60, 1),
(3, 'Sea Salt Crisps',           'Hand-cooked, lightly salted',                  1.20, 1),
(3, 'Veggie Samosa',             'Spiced potato and pea, baked',                 1.80, 1),
(4, 'Flat White',                'Double shot, locally roasted beans',           2.40, 1),
(5, 'Fruit & Nut Flapjack',      'Oats, honey, raisins and almonds',             1.60, 1);

-- One historical order for Aisha (reference CE-20418)
INSERT INTO orders (order_ref, user_id, outlet, pickup_slot, status, total) VALUES
('CE-20418', 1, 'Main Campus Café', 'Today, 12:30', 'preparing', 12.40);

INSERT INTO order_items (order_id, item_id, quantity, unit_price, line_total) VALUES
(1, 1, 1, 5.80, 5.80),
(1, 2, 1, 4.50, 4.50),
(1, 5, 1, 2.10, 2.10);

INSERT INTO payments (order_id, method, amount, status) VALUES
(1, 'campus_card', 12.40, 'completed');
