'use strict';

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const CheckoutController = require('../controllers/CheckoutController');

router.use(requireLogin);

router.get('/checkout', CheckoutController.index);
router.get('/checkout/method/:m', CheckoutController.method);
router.post('/checkout', CheckoutController.place);

module.exports = router;
