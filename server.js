const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { ethers } = require("hardhat");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- CONFIGURATION ---
const CONTRACT_ADDRESS = "0x7a3f1Fa00D54882BA735a09A8822ad93C5a9Bfaa"; // <--- DOUBLE CHECK THIS!

// Load ABI
const artifacts = require("./artifacts/contracts/HospitalRecord.sol/HospitalRecord.json");
const CONTRACT_ABI = artifacts.abi;

// Helper: Get Contract with Signer (Account #0)
async function getContract() {
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:7545");
    const signer = await provider.getSigner(); 
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

// --- SERVER STARTUP CHECK ---
// This ensures the Server's Wallet is authorized to add patients
async function autoRegisterServer() {
    try {
        const contract = await getContract();
        const provider = new ethers.JsonRpcProvider("http://127.0.0.1:7545");
        const signer = await provider.getSigner();
        const myAddress = await signer.getAddress();

        // Check if we are already registered
        const hospital = await contract.hospitals(myAddress);
        if (!hospital.isRegistered) {
            console.log("⚠️ Server Wallet not registered. Auto-registering now...");
            const tx = await contract.registerHospital(myAddress, "Main Server Hospital");
            await tx.wait();
            console.log("✅ Server Wallet Auto-Registered!");
        } else {
            console.log("✅ Server Wallet is already a Registered Hospital.");
        }
    } catch (err) {
        console.error("❌ Error during auto-registration:", err.message);
    }
}

// --- API ENDPOINTS ---

app.get("/", (req, res) => res.send("✅ Backend Running!"));

// 1. ADD PATIENT (The Real Function)
app.post("/add-patient", async (req, res) => {
    try {
        const { patientId, name, ipfsHash } = req.body;
        const contract = await getContract();

        console.log(`🏥 Adding Patient: [ID: ${patientId}] ${name}`);
        
        // Call Smart Contract
        const tx = await contract.addPatient(patientId, name, ipfsHash);
        await tx.wait(); // Wait for mining

        res.json({ success: true, txHash: tx.hash });
    } catch (error) {
        console.error("Error adding patient:", error.reason || error.message);
        res.status(500).json({ success: false, error: error.reason || error.message });
    }
});

// 2. VIEW PATIENT (Audit Log)
app.get("/patient/:id", async (req, res) => {
    try {
        const patientId = req.params.id;
        const contract = await getContract();

        console.log(`🔍 Viewing Patient ID: ${patientId}...`);

        // This writes the "Access Log" to blockchain
        const tx = await contract.getPatientRecord(patientId);
        
        // Wait for transaction if your contract logic requires mining for the log
        // Note: For 'returns' values in a transaction, we often need to fetch them separately 
        // or rely on Events. For this demo, we assume success triggers the event.
        // Let's just return the data manually for the UI since we are the 'Hospital'
        
        // In a real read-only call we'd get data, but getPatientRecord is a transaction.
        // So we just confirm the transaction happened.
        // To display data, we can call the public mapping directly:
        const patientData = await contract.patients(patientId);

        res.json({ 
            success: true, 
            txHash: tx.hash,
            name: patientData.name, 
            ipfsHash: patientData.ipfsHash 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, async () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    await autoRegisterServer(); // Run the check on startup
});