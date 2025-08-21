const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const cloudinary = require('../config/cloudinary');
const { encryptBuffer, decryptBuffer } = require('../utils/encrypt');
const https = require('https');

exports.uploadFile = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const originalName = req.file.originalname;
  const mimeType = req.file.mimetype;

  const encrypted = encryptBuffer(req.file.buffer);
  const tempPath = `temp_${Date.now()}.enc`;
  fs.writeFileSync(tempPath, encrypted);

  const result = await cloudinary.uploader.upload(tempPath, {
    resource_type: 'raw',
    public_id: path.parse(originalName).name // optional: keeps name
  });

  fs.unlinkSync(tempPath);

  const token = jwt.sign(
    {
      fileUrl: result.secure_url,
      mimeType,
      originalName,
    },
    process.env.JWT_SECRET,
    { expiresIn: '10m' }
  );

  fs.appendFileSync('logs/access.log', `File uploaded: ${result.secure_url}\n`);

  res.json({ fileUrl: result.secure_url, accessToken: token });
};

exports.downloadFile = (req, res) => {
  const { fileUrl, mimeType, originalName } = req.user;

  https.get(fileUrl, (cloudRes) => {
    let chunks = [];

    cloudRes.on('data', chunk => chunks.push(chunk));
    cloudRes.on('end', () => {
      try {
        const encryptedBuffer = Buffer.concat(chunks);
        const decrypted = decryptBuffer(encryptedBuffer);

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `attachment; filename="${originalName}"`);
        res.send(decrypted);

        fs.appendFileSync('logs/access.log', `File downloaded: ${fileUrl} at ${new Date().toISOString()}\n`);
      } catch (err) {
        res.status(500).json({ error: 'Decryption failed' });
      }
    });
  }).on('error', () => {
    res.status(500).json({ error: 'File download failed from cloud' });
  });
};
