'use strict';

const express = require('express');
const router = express.Router();
const { requireRole } = require('../middleware/auth');
const AdminController = require('../controllers/AdminController');

router.use(requireRole('admin'));

router.get('/', AdminController.index);
router.get('/items/new', AdminController.newItem);
router.post('/items', AdminController.create);
router.get('/items/:id/edit', AdminController.editItem);
router.post('/items/:id', AdminController.update);
router.post('/items/:id/toggle', AdminController.toggle);
router.post('/items/:id/delete', AdminController.destroy);

module.exports = router;
