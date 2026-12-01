'use strict';

const express = require('express');
const router = express.Router();
const { requireRole } = require('../middleware/auth');
const StaffController = require('../controllers/StaffController');

router.use(requireRole('staff'));

router.get('/', StaffController.dashboard);
router.post('/orders/:id/status', StaffController.updateStatus);

module.exports = router;
