const express = require('express');
const router = express.Router();
const multer = require('multer'); // <-- 1. Import Multer

// <-- 2. Configure Multer to hold the file in memory buffer
const upload = multer({ storage: multer.memoryStorage() }); 

const authMiddleware = require('../middleware/authMiddleware');
const { uploadRecord, decryptRecord } = require('../controllers/recordController');

// <-- 3. Add upload.single('medicalFile') into the middle of the route!
router.post('/upload', authMiddleware, upload.single('medicalFile'), uploadRecord);

// Decrypt route stays exactly the same
router.post('/decrypt', authMiddleware, decryptRecord);

module.exports = router;