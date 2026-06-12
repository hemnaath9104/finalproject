const { ethers } = require('ethers');
require('dotenv').config();

// 1. Automatically load the compiled ABI from Hardhat's artifacts
const contractArtifact = require('../../artifacts/contracts/MedicalRecordV2.sol/MedicalRecordV2.json');
const contractABI = contractArtifact.abi;

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.RELAYER_PRIVATE_KEY, provider);

// 2. Your newly deployed V2 Contract Address
const contractAddress = "0x27A733Fa8d6e759dd5f3Aaa34dc872eaC996d0D3"; 

const contract = new ethers.Contract(contractAddress, contractABI, wallet);

const hashPatientId = (patientId) => ethers.id(patientId);

const addRecordOnChain = async (patientId, ipfsHash) => {
    const patientIdHash = hashPatientId(patientId);
    
    // Send the transaction to Ganache
    const tx = await contract.addPatientRecord(patientIdHash, ipfsHash);
    return await tx.wait(); // Wait for it to be mined
};

module.exports = { addRecordOnChain };