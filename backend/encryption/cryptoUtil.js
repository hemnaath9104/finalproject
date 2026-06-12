const crypto = require('crypto');
require('dotenv').config();

const ALGORITHM = 'aes-256-cbc';
const SECRET_KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex'); 

const encryptFile = (fileBuffer) => {
    const iv = crypto.randomBytes(16); 
    const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);
    const encrypted = Buffer.concat([cipher.update(fileBuffer), cipher.final()]);
    return Buffer.concat([iv, encrypted]);
};

const decryptFile = (encryptedBufferWithIv) => {
    const iv = encryptedBufferWithIv.slice(0, 16);
    const encryptedData = encryptedBufferWithIv.slice(16);
    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
    return Buffer.concat([decipher.update(encryptedData), decipher.final()]);
};

module.exports = { encryptFile, decryptFile };