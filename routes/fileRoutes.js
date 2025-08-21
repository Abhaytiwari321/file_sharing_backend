const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage });

const { uploadFile, downloadFile } = require('../controllers/fileController');
const authenticate = require('../middlewares/authenticate');
// for single upload
router.post('/upload', upload.single('file'), uploadFile);
// for multiple upload -- 
//router.post('/upload', upload.array('files', 10), uploadMultipleFiles);


// routes/fileRoutes.js
router.get('/download', authenticate, downloadFile); // no longer downloadInfo

module.exports = router;
