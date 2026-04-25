const express = require('express');
const router = express.Router();
const highlightController = require('../controllers/highlightController');
const auth = require('../middleware/auth');

/**
 * @route   POST /api/highlights
 * @desc    Create a new highlight
 * @access  Private
 */
router.post('/', auth, highlightController.createHighlight);

/**
 * @route   POST /api/highlights/batch
 * @desc    Create multiple highlights at once
 * @access  Private
 */
router.post('/batch', auth, highlightController.createBatchHighlights);

/**
 * @route   GET /api/highlights
 * @desc    Get highlights for a PDF
 * @access  Private
 */
router.get('/', auth, highlightController.getHighlights);

/**
 * @route   PUT /api/highlights/:id
 * @desc    Update a highlight's color or note
 * @access  Private
 */
router.put('/:id', auth, highlightController.updateHighlight);

/**
 * @route   DELETE /api/highlights/:id
 * @desc    Delete a highlight
 * @access  Private
 */
router.delete('/:id', auth, highlightController.deleteHighlight);

module.exports = router;
