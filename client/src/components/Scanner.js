import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';

const Scanner = () => {
    const [scanData, setScanData] = useState(null);
    const [error, setError] = useState('');
    const handleDecrypt = async () => {
        try {
            const token = localStorage.getItem('hospitalToken');
            
            // Ping the backend to fetch from IPFS and decrypt
            const response = await axios.post('http://localhost:5000/api/records/decrypt', {
                ipfsHash: scanData.ipfsHash
            }, {
                headers: { 'Authorization': `Bearer ${token}` },
                responseType: 'blob' // Crucial: We are expecting a file/blob back, not text!
            });

            // Create a temporary link in the browser to download the decrypted file
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Decrypted_Record_${scanData.patientId}.pdf`); 
            document.body.appendChild(link);
            link.click();
            
            // Clean up
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Decryption failed:", error);
            alert("❌ Failed to decrypt and download the record from the blockchain.");
        }
    };

    useEffect(() => {
        // Initialize the webcam scanner
        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
            false
        );

        // What happens when it successfully reads a QR code
        const onScanSuccess = (decodedText) => {
            try {
                // Parse the JSON data from the QR code
                const parsedData = JSON.parse(decodedText);
                setScanData(parsedData);
                
                // Stop scanning once we get the data
                scanner.clear(); 
            } catch (err) {
                setError("Invalid QR Code. This does not belong to the Medical System.");
            }
        };

        // Render the scanner UI
        scanner.render(onScanSuccess, (err) => { /* ignore continuous scanning errors */ });

        // Cleanup when we leave the page
        return () => {
            scanner.clear().catch(e => console.error(e));
        };
    }, []);

    return (
        <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <h2>Doctor's Scanner Portal</h2>
            <p>Please point your camera at the patient's Phygital QR Code.</p>
            
            {!scanData ? (
                <div style={{ width: '400px', margin: '0 auto' }}>
                    {/* The camera feed will appear inside this div */}
                    <div id="reader"></div>
                    {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
                </div>
            ) : (
                <div style={{ border: '2px solid #28a745', padding: '20px', borderRadius: '8px', width: '400px', margin: '0 auto', backgroundColor: '#f8fff9' }}>
                    <h3 style={{ color: '#28a745' }}>✅ Secure Record Located!</h3>
                    <p><strong>Patient ID:</strong> {scanData.patientId}</p>
                    <p><strong>IPFS Hash:</strong> {scanData.ipfsHash}</p>
                    <p style={{ fontSize: '12px', color: 'gray' }}>Ready to decrypt and download from the blockchain network.</p>
                    
                    <button 
                        onClick={handleDecrypt} 
                        style={{ padding: '10px', marginTop: '15px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer', width: '100%' }}
                    >
                        Decrypt & View Record
                    </button>
                    
                    <button 
                        onClick={() => window.location.reload()} 
                        style={{ padding: '10px', marginTop: '10px', backgroundColor: '#dc3545', color: 'white', border: 'none', cursor: 'pointer', width: '100%' }}
                    >
                        Scan Another Patient
                    </button>
                </div>
            )}
        </div>
    );
};

export default Scanner;