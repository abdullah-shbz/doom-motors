const express = require('express');
const Product = require('../models/Product');
const Branch = require('../models/Branch');
const Order = require('../models/Order');

const router = express.Router();

// Simple shared-secret verification for n8n <-> Express webhooks
const verifyN8nSecret = (req, res, next) => {
  const expected = process.env.N8N_WEBHOOK_SECRET || 'sehgalmotors_n8n_shared_secret';
  const provided = req.headers['x-n8n-secret'] || req.query.secret;
  if (provided !== expected) {
    return res.status(401).json({ message: 'Invalid n8n webhook secret' });
  }
  next();
};

router.use(verifyN8nSecret);

// GET /api/webhooks/n8n/catalog-summary — Used by Workflow 01 (Chatwoot AI Support Chatbot)
router.get('/catalog-summary', async (req, res, next) => {
  try {
    const [products, branches] = await Promise.all([
      Product.find().select('title sku price category brand stock slug').limit(40),
      Branch.find().select('name city type address phones hours'),
    ]);
    res.json({ products, branches });
  } catch (err) {
    next(err);
  }
});

// GET /api/webhooks/n8n/order-lookup?orderNumber=SM-XXXXXX
router.get('/order-lookup', async (req, res, next) => {
  try {
    const orderNumber = (req.query.orderNumber || '').trim().toUpperCase();
    if (!orderNumber) return res.status(400).json({ message: 'orderNumber required' });
    const order = await Order.findOne({ orderNumber }).select(
      'orderNumber status total paymentMethod trackingNumber createdAt customerInfo.city items'
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/webhooks/n8n/orders-snapshot — Used by Workflow 02
router.get('/orders-snapshot', async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(30);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// POST /api/webhooks/n8n/order-analysis — Saves AI order analysis back to MongoDB
router.post('/order-analysis', async (req, res, next) => {
  try {
    const { orderId, riskLevel, summary, recommendedAction } = req.body;
    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        aiAnalysis: {
          riskLevel: ['Low', 'Medium', 'High'].includes(riskLevel) ? riskLevel : 'Low',
          summary: summary || 'AI analysis completed',
          recommendedAction: recommendedAction || '',
          analyzedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ ok: true, orderNumber: order.orderNumber });
  } catch (err) {
    next(err);
  }
});

// POST /api/webhooks/n8n/invoice-status — Updates Email / WhatsApp invoice delivery flags
router.post('/invoice-status', async (req, res, next) => {
  try {
    const { orderId, invoiceEmailSent, whatsappInvoiceSent } = req.body;
    const update = {};
    if (invoiceEmailSent !== undefined) update.invoiceEmailSent = Boolean(invoiceEmailSent);
    if (whatsappInvoiceSent !== undefined) update.whatsappInvoiceSent = Boolean(whatsappInvoiceSent);

    const order = await Order.findByIdAndUpdate(orderId, update, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ ok: true, orderNumber: order.orderNumber });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
