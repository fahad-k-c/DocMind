const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const auth = require('../middleware/auth');

/**
 * @route   POST /api/chat/ask
 * @desc    Ask a question about a PDF (RAG + Streaming)
 * @access  Private
 */
router.post('/ask', auth, chatController.ask);

/**
 * @route   GET /api/chat/sessions
 * @desc    Get all chat sessions for the user
 * @access  Private
 */
router.get('/sessions', auth, chatController.getSessions);

/**
 * @route   GET /api/chat/sessions/:id/messages
 * @desc    Get all messages for a specific session
 * @access  Private
 */
router.get('/sessions/:id/messages', auth, chatController.getSessionMessages);

/**
 * @route   DELETE /api/chat/sessions/:id
 * @desc    Delete a chat session and its messages
 * @access  Private
 */
router.delete('/sessions/:id', auth, chatController.deleteSession);

module.exports = router;
