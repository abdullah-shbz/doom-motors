const express = require('express');
const ContactMessage = require('../models/ContactMessage');

const router = express.Router();

// POST /api/contact — Contact Us, PPF Quote, or Products on Demand
router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, city, type, vehicleInfo, message } = req.body;
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ message: 'Name, email, phone, and message are required' });
    }
    const inquiry = await ContactMessage.create({
      name,
      email,
      phone,
      city: city || 'Lahore',
      type: type || 'General Inquiry',
      vehicleInfo: vehicleInfo || '',
      message,
    });
    res.status(201).json({ inquiry, message: 'Thank you! Our team will contact you shortly.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
