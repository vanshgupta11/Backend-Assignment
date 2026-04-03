const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, requireRole } = require('../middleware/auth');
const { validateCreateUser } = require('../controllers/userController');

router.post('/', authenticate, requireRole('admin'), validateCreateUser, userController.createUser);
router.post('/login', userController.loginUser);
router.put('/:id', authenticate, requireRole('admin'), userController.updateUser);

module.exports = router;