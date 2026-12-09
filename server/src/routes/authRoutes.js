const express = require('express');
const User = require('../models/User');
const { generateToken, protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, whatsappActive } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone: phone || '',
      whatsappActive: whatsappActive !== false,
    });
    res.status(201).json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        whatsappActive: user.whatsappActive,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user || !(await user.matchPassword(password || ''))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        whatsappActive: user.whatsappActive,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password').populate('wishlist');
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.name) user.name = req.body.name;
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (req.body.whatsappActive !== undefined) user.whatsappActive = req.body.whatsappActive;
    if (req.body.addresses) user.addresses = req.body.addresses;
    if (req.body.password && req.body.password.length >= 6) {
      user.password = req.body.password;
    }

    await user.save();
    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        whatsappActive: user.whatsappActive,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/wishlist/:productId
router.post('/wishlist/:productId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const pid = req.params.productId;
    const exists = user.wishlist.some((id) => id.toString() === pid);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== pid);
    } else {
      user.wishlist.push(pid);
    }
    await user.save();
    await user.populate('wishlist');
    res.json({ wishlist: user.wishlist, added: !exists });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
