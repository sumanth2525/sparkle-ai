const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const redis = require('../config/redis');

const router = express.Router();

// Generate JWT token
const generateToken = (userId, phoneNumber) => {
  return jwt.sign(
    { userId, phoneNumber },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Send OTP (Mock - replace with actual SMS service)
router.post('/send-otp', [
  body('phoneNumber').isMobilePhone().withMessage('Invalid phone number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { phoneNumber } = req.body;
    const mockOTP = '1234'; // Replace with actual OTP generation

    // Store OTP in Redis (expires in 5 minutes)
    await redis.set(`otp:${phoneNumber}`, mockOTP, 300);

    // In production, send SMS here
    // await sendSMS(phoneNumber, mockOTP);

    res.json({
      success: true,
      message: 'OTP sent successfully',
      // Remove this in production
      otp: process.env.NODE_ENV === 'development' ? mockOTP : undefined
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP'
    });
  }
});

// Verify OTP and Login/Register
router.post('/verify-otp', [
  body('phoneNumber').isMobilePhone().withMessage('Invalid phone number'),
  body('otp').isLength({ min: 4, max: 6 }).withMessage('OTP must be 4-6 digits')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { phoneNumber, otp } = req.body;

    // Get stored OTP from Redis
    const storedOTP = await redis.get(`otp:${phoneNumber}`);

    if (!storedOTP || storedOTP !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Delete OTP after verification
    await redis.del(`otp:${phoneNumber}`);

    // Check if user exists
    let user = await db.query(
      'SELECT * FROM users WHERE phone_number = $1',
      [phoneNumber]
    );

    if (user.rows.length === 0) {
      // Create new user
      const result = await db.query(
        `INSERT INTO users (phone_number, created_at) 
         VALUES ($1, NOW()) 
         RETURNING id, phone_number, created_at`,
        [phoneNumber]
      );
      user = result;
    }

    const userId = user.rows[0].id;
    const token = generateToken(userId, phoneNumber);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.rows[0].id,
        phoneNumber: user.rows[0].phone_number
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP'
    });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (token) {
      // Blacklist token (expires in 7 days - same as token expiry)
      await redis.set(`blacklist:${token}`, 'true', 7 * 24 * 60 * 60);
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to logout'
    });
  }
});

module.exports = router;

