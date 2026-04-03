const Record = require('../models/Record');
const { body, validationResult } = require('express-validator');

exports.validateCreateRecord = [
    body('amount').isNumeric().withMessage('Amount must be a number.'),
    body('type').isIn(['income', 'expense']).withMessage("Type must be 'income' or 'expense'."),
    body('category').notEmpty().withMessage('Category is required.'),
    body('date').isISO8601().toDate().withMessage('Invalid date format.'),
    body('notes').optional().isString()
];

// Create a new record
exports.createRecord = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array().map(e => ({ field: e.param, message: e.msg })) });
    }

    try {
        const record = new Record({ ...req.body, userId: req.user.id });
        await record.save();
        res.status(201).send(record);
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
};

// View records with filtering
exports.getRecords = async (req, res) => {
    try {
        const { type, category, from, to } = req.query;
        const filter = { userId: req.user.id, deletedAt: null };

        if (type) filter.type = type;
        if (category) filter.category = category;
        if (from) filter.date = { ...filter.date, $gte: new Date(from) };
        if (to) filter.date = { ...filter.date, $lte: new Date(to) };
        
        const records = await Record.find(filter);
        res.send(records);
    } catch (error) {
        res.status(500).send({ error: 'An error occurred while fetching records.' });
    }
};

// Update a record
exports.updateRecord = async (req, res) => {
    try {
        const { id } = req.params;
        const record = await Record.findOneAndUpdate({ _id: id, userId: req.user.id, deletedAt: null }, req.body, { new: true });
        if (!record) {
            return res.status(404).send({ error: 'Record not found' });
        }
        res.send(record);
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
};

// Soft delete a record
exports.deleteRecord = async (req, res) => {
    try {
        const { id } = req.params;
        const record = await Record.findOneAndUpdate({ _id: id, userId: req.user.id }, { deletedAt: new Date() }, { new: true });
        if (!record) {
            return res.status(404).send({ error: 'Record not found' });
        }
        res.send({ message: 'Record deleted successfully' });
    } catch (error) {
        res.status(500).send({ error: 'An error occurred while deleting the record.' });
    }
};