'use strict';

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const CartController = require('../controllers/CartController');

router.use(requireLogin);

router.get('/cart', CartController.index);
router.get('/cart/add/:id', CartController.add);
router.get('/cart/inc/:id', CartController.inc);
router.get('/cart/dec/:id', CartController.dec);
router.get('/cart/remove/:id', CartController.remove);
router.get('/cart/slot/:value', CartController.slot);

module.exports = router;
