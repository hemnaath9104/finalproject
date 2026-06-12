const axios = require('axios');
const FormData = require('form-data');
require('dotenv').config();

const pinFileToIPFS = async (encryptedBuffer, patientId) => {
    const url = `https://api.pinata.cloud/pinning/pinFileToIPFS`;

    // Create a form data object to hold the file
    let data = new FormData();
    
    // We append the encrypted buffer directly. We name it with a .enc extension 
    // to denote that it is an AES-256 encrypted file, not a raw PDF/Image.
    data.append('file', encryptedBuffer, {
        filename: `patient_${patientId}_record.enc`,
    });

    try {
        const response = await axios.post(url, data, {
            maxBodyLength: 'Infinity', // Required for larger files
            headers: {
                'Content-Type': `multipart/form-data; boundary=${data._boundary}`,
                'pinata_api_key': process.env.PINATA_API_KEY,
                'pinata_secret_api_key': process.env.PINATA_SECRET_KEY
            }
        });
        
        console.log(`Successfully uploaded to IPFS. Hash: ${response.data.IpfsHash}`);
        return response.data.IpfsHash; // This is the CID that goes to the Blockchain
        
    } catch (error) {
        console.error("Error uploading to Pinata:", error);
        throw new Error("IPFS Upload Failed");
    }
};

module.exports = { pinFileToIPFS };