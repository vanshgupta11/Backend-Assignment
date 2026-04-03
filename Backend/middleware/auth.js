const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
        const user = await User.findOne({ _id: decoded.id });

        if (!user) {
            return res.status(401).send({ error: 'Authentication failed. User not found.' });
        }

        if (user.status === 'inactive') {
            return res.status(401).send({ error: 'Account is deactivated.' });
        }

        req.token = token;
        req.user = user;
        next();
    } catch (error) {
        res.status(401).send({ error: 'Please authenticate.' });
    }
};

const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).send({ error: 'Forbidden', message: 'You do not have permission to perform this action.' });
        }
        next();
    };
};

module.exports = {
    authenticate,
    requireRole
};