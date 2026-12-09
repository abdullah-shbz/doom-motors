const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const ContactMessage = require('../models/ContactMessage');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect, adminOnly);

// GET /api/admin/analytics
router.get('/analytics', async (req, res, next) => {
  try {
    const [totalProducts, totalUsers, orders, lowStockProducts, unreadInquiries] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Order.find().sort({ createdAt: -1 }),
      Product.find({ stock: { $lte: 5 } }).select('title sku stock category price').limit(10),
      ContactMessage.countDocuments({ status: 'New' }),
    ]);

    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.total || 0), 0);

    const statusCounts = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    const cityMap = {};
    for (const o of orders) {
      const city = o.customerInfo?.city || 'Other';
      cityMap[city] = (cityMap[city] || 0) + (o.total || 0);
    }
    const revenueByCity = Object.entries(cityMap)
      .map(([city, revenue]) => ({ city, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    const aiInsights = orders
      .filter((o) => o.aiAnalysis && o.aiAnalysis.summary)
      .slice(0, 8)
      .map((o) => ({
        orderId: o._id,
        orderNumber: o.orderNumber,
        total: o.total,
        city: o.customerInfo?.city,
        ...o.aiAnalysis.toObject?.() || o.aiAnalysis,
      }));

    res.json({
      kpis: {
        totalRevenue,
        totalOrders: orders.length,
        totalProducts,
        totalUsers,
        unreadInquiries,
      },
      statusCounts,
      revenueByCity,
      lowStockProducts,
      aiInsights,
      recentOrders: orders.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/users/:id/role
router.put('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/inquiries
router.get('/inquiries', async (req, res, next) => {
  try {
    const inquiries = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ inquiries });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/inquiries/:id
router.put('/inquiries/:id', async (req, res, next) => {
  try {
    const inquiry = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status || 'Reviewed' },
      { new: true }
    );
    res.json({ inquiry });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
