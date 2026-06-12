const jwt = require('jsonwebtoken');
require('dotenv').config();

// Mock database of registered hospitals for your MCA project
const registeredHospitals = [
    { id: "HOSPITAL_001", username: "apollo_admin", password: "password123", walletAddress: "0x..." },
    { id: "HOSPITAL_002", username: "kmch_admin", password: "password123", walletAddress: "0x..." }
];

const login = (req, res) => {
    const { username, password } = req.body;

    // 1. Verify credentials
    const hospital = registeredHospitals.find(h => h.username === username && h.password === password);
    
    if (!hospital) {
        return res.status(401).json({ error: "Invalid username or password" });
    }

    // 2. Generate JWT Token (Expires in 24 hours)
    const token = jwt.sign(
        { id: hospital.id, role: "HOSPITAL_ADMIN", wallet: hospital.walletAddress },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );

    res.status(200).json({
        message: "Login successful",
        token: token,
        hospitalId: hospital.id
    });
};

module.exports = { login };