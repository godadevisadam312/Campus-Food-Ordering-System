'use strict';

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const OrderController = require('../controllers/OrderController');

router.get('/orders', requireLogin, OrderController.list);
router.get('/orders/:ref', requireLogin, OrderController.show);

module.exports = router;
