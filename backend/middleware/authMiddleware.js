const jwt = require('jsonwebtoken');

// 1. Verify Token matches System Standards
const verifyToken = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: 'Access Denied. No Token Provided.' });

    try {
        // Remove 'Bearer ' prefix if present
        const cleanToken = token.replace('Bearer ', '');
        const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);
        req.user = verified; // Attach user payload to request
        next();
    } catch (err) {
        res.status(400).json({ message: 'Invalid Token' });
    }
};

// 2. RBAC: Admin Only Middleware
const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Access Forbidden: Admins Only' });
    }
    next();
};

module.exports = { verifyToken, requireAdmin };