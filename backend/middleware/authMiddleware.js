const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyJWT = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: "Access Denied. No token provided." });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Attach hospital/user data to request
        next();
    } catch (err) {
        res.status(403).json({ error: "Invalid or Expired Token." });
    }
};

module.exports = verifyJWT;