const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

exports.validateCreateUser = [
    body('name').notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Must be a valid email.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
    body('role').isIn(['admin', 'analyst', 'viewer']).withMessage("Role must be 'admin', 'analyst', or 'viewer'.")
];

// Create a new user - accessible only by Admin
exports.createUser = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array().map(e => ({ field: e.param, message: e.msg })) });
    }

    try {
        const { name, email, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 8);
        const user = new User({ name, email, password: hashedPassword, role });
        await user.save();
        res.status(201).send({ id: user._id, name: user.name, email: user.email, role: user.role, status: user.status });
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
};

// Update user role and status - accessible only by Admin
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, status } = req.body;

        const updates = {};
        if (role) updates.role = role;
        if (status) updates.status = status;

        const user = await User.findByIdAndUpdate(id, updates, { new: true });
        if (!user) {
            return res.status(404).send({ error: 'User not found' });
        }
        res.send({ id: user._id, name: user.name, email: user.email, role: user.role, status: user.status });
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
};

// User login
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).send({ error: 'Invalid credentials' });
        }

        if (user.status === 'inactive') {
            return res.status(401).send({ error: 'Account is deactivated.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).send({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' });
        res.send({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
};