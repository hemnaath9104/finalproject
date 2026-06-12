import React, { useState } from 'react';
import axios from 'axios';
import { QRCodeCanvas } from 'qrcode.react'; // Generates our Phygital QR code

const Dashboard = () => {
    const [patientId, setPatientId] = useState('');
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState('');
    const [qrData, setQrData] = useState(null);

    const handleUpload = async (e) => {
        e.preventDefault();
        
        if (!file) {
            setStatus('Please select a file to upload.');
            return;
        }

        setStatus('🔒 Encrypting & anchoring to Blockchain... Please wait.');
        setQrData(null); // Reset QR code on new upload

        // 1. Get the JWT token we saved during login
        const token = localStorage.getItem('hospitalToken');

        // 2. Prepare the Form Data (just like we did in Postman)
        const formData = new FormData();
        formData.append('patientId', patientId);
        formData.append('medicalFile', file);

        try {
            // 3. Send to our Node.js Backend
            const response = await axios.post('http://localhost:5000/api/records/upload', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            // 4. On Success, generate the QR Code payload!
            const hash = response.data.ipfsHash;
            
            // We package the ID and Hash into a JSON string for the scanner to read later
            const qrPayload = JSON.stringify({ 
                patientId: patientId, 
                ipfsHash: hash 
            });
            
            setQrData(qrPayload);
            setStatus('✅ Success! Record securely stored on IPFS & Blockchain.');
            
        } catch (error) {
            console.error("Upload error:", error);
            setStatus('❌ Failed to process medical record. Check connection.');
        }
    };

    return (
        <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <h2>Secure Medical Record Upload</h2>
            <a href="/scanner" style={{ display: 'block', marginBottom: '20px', color: '#007bff' }}>Go to Doctor's Scanner 📷</a>
            
            {/* The Upload Form */}
            <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', width: '350px', margin: '0 auto', border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
                <input 
                    type="text" 
                    placeholder="Enter Patient ID (e.g., PATIENT_001)" 
                    value={patientId} 
                    onChange={(e) => setPatientId(e.target.value)} 
                    style={{ margin: '10px 0', padding: '10px' }}
                    required 
                />
                <input 
                    type="file" 
                    onChange={(e) => setFile(e.target.files[0])} 
                    style={{ margin: '10px 0', padding: '10px' }}
                    required 
                />
                <button type="submit" style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                    Encrypt & Upload
                </button>
            </form>

            {/* Status Message */}
            {status && <p style={{ marginTop: '20px', fontWeight: 'bold' }}>{status}</p>}

            {/* The Generated QR Code */}
            {qrData && (
                <div style={{ marginTop: '30px', padding: '20px', border: '2px dashed #007bff', display: 'inline-block' }}>
                    <h3>Patient QR Code</h3>
                    <p style={{ fontSize: '12px', color: 'gray' }}>Scan this to access encrypted records</p>
                    <QRCodeCanvas value={qrData} size={200} level={"H"} />
                    <br />
                    <button 
                        onClick={() => alert("In a real app, this would print the QR code for the patient's physical card!")} 
                        style={{ marginTop: '15px', padding: '8px 15px', cursor: 'pointer' }}
                    >
                        🖨️ Print QR Code
                    </button>
                </div>
            )}
        </div>
    );
};

export default Dashboard;