const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const redis = require('../config/redis');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All chat routes require authentication
router.use(authenticate);

// Send message
router.post('/messages', [
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('conversationId').optional().isInt().withMessage('Invalid conversation ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { message, conversationId } = req.body;
    const userId = req.user.userId;

    // Get or create conversation
    let convId = conversationId;
    if (!convId) {
      const convResult = await db.query(
        `INSERT INTO conversations (user_id, created_at) 
         VALUES ($1, NOW()) 
         RETURNING id`,
        [userId]
      );
      convId = convResult.rows[0].id;
    }

    // Save user message
    const userMsg = await db.query(
      `INSERT INTO messages (conversation_id, user_id, message, is_user, created_at) 
       VALUES ($1, $2, $3, true, NOW()) 
       RETURNING *`,
      [convId, userId, message]
    );

    // TODO: Process with AI and generate response
    // For now, return a placeholder response
    const aiResponse = 'Thanks for your message! This is a placeholder response. AI integration coming soon.';

    // Save AI response
    const aiMsg = await db.query(
      `INSERT INTO messages (conversation_id, user_id, message, is_user, created_at) 
       VALUES ($1, $2, $3, false, NOW()) 
       RETURNING *`,
      [convId, userId, aiResponse]
    );

    // Clear cache for this conversation
    await redis.del(`chat:${convId}`);

    res.json({
      success: true,
      data: {
        userMessage: userMsg.rows[0],
        aiMessage: aiMsg.rows[0],
        conversationId: convId
      }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message'
    });
  }
});

// Get conversation history
router.get('/conversations/:conversationId/messages', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.userId;

    // Check cache first
    const cacheKey = `chat:${conversationId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    // Verify user owns this conversation
    const convCheck = await db.query(
      'SELECT id FROM conversations WHERE id = $1 AND user_id = $2',
      [conversationId, userId]
    );

    if (convCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    // Get messages
    const messages = await db.query(
      `SELECT * FROM messages 
       WHERE conversation_id = $1 
       ORDER BY created_at ASC`,
      [conversationId]
    );

    // Cache for 5 minutes
    await redis.set(cacheKey, messages.rows, 300);

    res.json({
      success: true,
      data: messages.rows
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get messages'
    });
  }
});

// Get all conversations for user
router.get('/conversations', async (req, res) => {
  try {
    const userId = req.user.userId;

    const conversations = await db.query(
      `SELECT c.*, 
              (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count,
              (SELECT message FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
       FROM conversations c 
       WHERE c.user_id = $1 
       ORDER BY c.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: conversations.rows
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get conversations'
    });
  }
});

module.exports = router;

