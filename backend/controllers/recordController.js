const { encryptFile, decryptFile } = require('../encryption/cryptoUtil'); // Added decryptFile!
const { pinFileToIPFS } = require('../services/pinataService');
const { addRecordOnChain } = require('../services/ethersService');
const axios = require('axios'); // We need axios to fetch the file back from IPFS

const uploadRecord = async (req, res) => {
    try {
        const { patientId } = req.body;
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });

        const fileBuffer = req.file.buffer;

        // 1. Encrypt File
        const encryptedBuffer = encryptFile(fileBuffer);

        // 2. Upload to IPFS
        const ipfsHash = await pinFileToIPFS(encryptedBuffer, patientId);

        // 3. Store on Blockchain (Uncommented because your Ganache is working!)
        const txReceipt = await addRecordOnChain(patientId, ipfsHash);

        res.status(201).json({ 
            message: "Record processed securely", 
            ipfsHash: ipfsHash,
            txHash: txReceipt.hash // Returns the blockchain transaction hash!
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to process medical record." });
    }
};

// NEW: Decrypt Function for the Doctor's Scanner
const decryptRecord = async (req, res) => {
    try {
        const { ipfsHash } = req.body;

        if (!ipfsHash) {
            return res.status(400).json({ error: "IPFS Hash is required" });
        }

        console.log(`📥 Fetching encrypted file from IPFS: ${ipfsHash}...`);

        // 1. Fetch the encrypted file from the IPFS network (via Pinata Gateway)
        const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
        const response = await axios.get(gatewayUrl, {
            responseType: 'arraybuffer' // We need the raw encrypted buffer!
        });

        const encryptedBuffer = Buffer.from(response.data);

        // 2. Decrypt the Buffer using your existing crypto utility
        const decryptedBuffer = decryptFile(encryptedBuffer);

        console.log("✅ File successfully decrypted!");

        // 3. Send the clean file back to the React frontend
        res.setHeader('Content-Type', 'application/pdf'); // Assuming PDF, works for most docs
        res.setHeader('Content-Disposition', `attachment; filename="Decrypted_Record_${ipfsHash}.pdf"`);
        res.send(decryptedBuffer);

    } catch (error) {
        console.error("❌ Decryption Error:", error);
        res.status(500).json({ error: "Failed to decrypt the record from the blockchain network." });
    }
};

// Make sure to export both!
module.exports = { uploadRecord, decryptRecord };