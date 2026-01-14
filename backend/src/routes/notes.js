const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const redis = require('../config/redis');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All notes routes require authentication
router.use(authenticate);

// Get all notes
router.get('/', async (req, res) => {
  try {
    const userId = req.user.userId;

    // Check cache
    const cacheKey = `notes:${userId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    const notes = await db.query(
      `SELECT * FROM notes 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );

    // Cache for 2 minutes
    await redis.set(cacheKey, notes.rows, 120);

    res.json({
      success: true,
      data: notes.rows
    });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get notes'
    });
  }
});

// Get single note
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const note = await db.query(
      'SELECT * FROM notes WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (note.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    res.json({
      success: true,
      data: note.rows[0]
    });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get note'
    });
  }
});

// Create note
router.post('/', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('content').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { title, content, color } = req.body;
    const userId = req.user.userId;

    const note = await db.query(
      `INSERT INTO notes (user_id, title, content, color, created_at) 
       VALUES ($1, $2, $3, $4, NOW()) 
       RETURNING *`,
      [userId, title, content || '', color || '#FF6B6B']
    );

    // Clear cache
    await redis.del(`notes:${userId}`);

    res.status(201).json({
      success: true,
      data: note.rows[0]
    });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create note'
    });
  }
});

// Update note
router.put('/:id', [
  body('title').optional().trim().notEmpty(),
  body('content').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const userId = req.user.userId;
    const { title, content, color } = req.body;

    // Check if note exists and belongs to user
    const existing = await db.query(
      'SELECT id FROM notes WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    const note = await db.query(
      `UPDATE notes 
       SET title = COALESCE($1, title),
           content = COALESCE($2, content),
           color = COALESCE($3, color),
           updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [title, content, color, id, userId]
    );

    // Clear cache
    await redis.del(`notes:${userId}`);

    res.json({
      success: true,
      data: note.rows[0]
    });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update note'
    });
  }
});

// Delete note
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const result = await db.query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    // Clear cache
    await redis.del(`notes:${userId}`);

    res.json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete note'
    });
  }
});

module.exports = router;

