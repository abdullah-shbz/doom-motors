const express = require('express');
const Branch = require('../models/Branch');

const router = express.Router();

// GET /api/branches
router.get('/', async (req, res, next) => {
  try {
    const { city, type, search } = req.query;
    const filter = {};
    if (city && city !== 'All') filter.city = city;
    if (type && type !== 'All') filter.type = type;
    if (search) {
      const rx = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: rx }, { city: rx }, { address: rx }, { subtitle: rx }];
    }
    const branches = await Branch.find(filter).sort({ city: 1, name: 1 });
    res.json({ branches });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
