'use strict';

const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middleware/auth');
const MenuController = require('../controllers/MenuController');

router.get('/menu', requireLogin, MenuController.index);

module.exports = router;
