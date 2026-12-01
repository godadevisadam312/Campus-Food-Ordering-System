-- ============================================================
-- CampusEats - Complete MySQL file (schema + seed data)
-- Sprint 4. Run this single file in MySQL Workbench or the CLI.
-- ============================================================

-- ============================================================
-- CampusEats - Campus Food Ordering System
-- Sprint 4 database design (schema)
--
-- Six entities from the Sprint 2 Entity Relationship Diagram:
-- User, Category, Menu_Item, Order, Order_Item, Payment.
-- ============================================================

CREATE DATABASE IF NOT EXISTS campuseats
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campuseats;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('student','staff','admin') NOT NULL DEFAULT 'student',
  card_balance  DECIMAL(7,2) NOT NULL DEFAULT 0.00,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE menu_items (
  item_id      INT AUTO_INCREMENT PRIMARY KEY,
  category_id  INT NOT NULL,
  name         VARCHAR(120) NOT NULL,
  description  VARCHAR(255) NOT NULL,
  price        DECIMAL(6,2) NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_item_category
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
) ENGINE=InnoDB;

CREATE TABLE orders (
  order_id    INT AUTO_INCREMENT PRIMARY KEY,
  order_ref   VARCHAR(20) NOT NULL UNIQUE,
  user_id     INT NOT NULL,
  outlet      VARCHAR(120) NOT NULL,
  pickup_slot VARCHAR(40) NOT NULL,
  status      ENUM('received','preparing','ready','collected') NOT NULL DEFAULT 'received',
  total       DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE order_items (
  order_item_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id      INT NOT NULL,
  item_id       INT NOT NULL,
  quantity      INT NOT NULL DEFAULT 1,
  unit_price    DECIMAL(6,2) NOT NULL,
  line_total    DECIMAL(8,2) NOT NULL,
  CONSTRAINT fk_oi_order
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
  CONSTRAINT fk_oi_item
    FOREIGN KEY (item_id) REFERENCES menu_items(item_id)
) ENGINE=InnoDB;

CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  method     ENUM('campus_card','card','counter') NOT NULL,
  amount     DECIMAL(8,2) NOT NULL,
  status     ENUM('pending','completed','failed') NOT NULL DEFAULT 'completed',
  paid_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_order
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB;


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
