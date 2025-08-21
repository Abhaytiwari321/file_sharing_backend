// utils/encrypt.js
const crypto = require('crypto');
require('dotenv').config();

const algorithm = 'aes-256-cbc';
const key = Buffer.from(process.env.ENCRYPTION_KEY); // 32 bytes
const iv = Buffer.from(process.env.ENCRYPTION_IV);   // 16 bytes

exports.encryptBuffer = (buffer) => {
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  return Buffer.concat([cipher.update(buffer), cipher.final()]);
};

exports.decryptBuffer = (buffer) => {
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  return Buffer.concat([decipher.update(buffer), decipher.final()]);
};
