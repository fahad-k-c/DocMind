const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdfController = require('../controllers/pdfController');
const auth = require('../middleware/auth');

// Multer Configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

/**
 * @route   POST /api/pdfs/upload
 * @desc    Upload and start processing a PDF
 * @access  Private
 */
router.post('/upload', auth, upload.single('pdf'), pdfController.uploadPdf);

/**
 * @route   GET /api/pdfs
 * @desc    Get all PDFs for the authenticated user
 * @access  Private
 */
router.get('/', auth, pdfController.getAllPdfs);

/**
 * @route   GET /api/pdfs/:id
 * @desc    Get single PDF details with signed URL
 * @access  Private
 */
router.get('/:id', auth, pdfController.getPdfById);

/**
 * @route   DELETE /api/pdfs/:id
 * @desc    Delete a PDF and its associated data
 * @access  Private
 */
router.delete('/:id', auth, pdfController.deletePdf);

/**
 * @route   GET /api/pdfs/:id/status
 * @desc    Get processing status of a PDF
 * @access  Private
 */
router.get('/:id/status', auth, pdfController.getPdfStatus);

module.exports = router;
