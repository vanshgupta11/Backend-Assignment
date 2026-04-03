const express = require('express');
const router = express.Router();
const recordController = require('../controllers/recordController');
const { authenticate, requireRole } = require('../middleware/auth');
const { validateCreateRecord } = require('../controllers/recordController');

router.post('/', authenticate, requireRole('admin', 'analyst'), validateCreateRecord, recordController.createRecord);
router.get('/', authenticate, requireRole('admin', 'analyst', 'viewer'), recordController.getRecords);
router.put('/:id', authenticate, requireRole('admin', 'analyst'), recordController.updateRecord);
router.delete('/:id', authenticate, requireRole('admin'), recordController.deleteRecord);

module.exports = router;