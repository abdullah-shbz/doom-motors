const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, optionalAuth, adminOnly } = require('../middleware/auth');
const { createAndStoreInvoice, generateInvoicePDFBuffer } = require('../services/invoiceService');
const { sendOrderInvoiceEmail } = require('../services/brevoService');
const { notifyOrderAutomations, triggerN8nWorkflow } = require('../services/n8nService');

const router = express.Router();

const generateOrderNumber = () => `SM-${Math.floor(100000 + Math.random() * 900000)}`;

// POST /api/orders — Place COD / Bank Transfer order (guest or logged-in)
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { customerInfo, items, addOns = {}, paymentMethod = 'COD' } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: 'Order must include at least one item' });
    }
    if (!customerInfo?.email || !customerInfo?.phone || !customerInfo?.firstName || !customerInfo?.address || !customerInfo?.city) {
      return res.status(400).json({ message: 'Please complete all required delivery fields' });
    }

    // Verify prices & stock from DB where available
    let subtotal = 0;
    const normalizedItems = [];
    const stockDeductions = [];
    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      let price = Number(item.price) || 0;
      let title = item.title;
      let image = item.image;
      let sku = item.sku || '';

      if (item.product) {
        const dbProduct = await Product.findById(item.product);
        if (!dbProduct) {
          return res.status(404).json({ message: `Product "${title || 'Item'}" is no longer available` });
        }
        if (dbProduct.stock <= 0) {
          return res.status(400).json({ message: `"${dbProduct.title}" is currently out of stock` });
        }
        if (dbProduct.stock < qty) {
          return res.status(400).json({
            message: `Only ${dbProduct.stock} unit(s) of "${dbProduct.title}" available in stock`,
          });
        }
        price = dbProduct.price;
        title = dbProduct.title;
        image = dbProduct.images?.[0] || image;
        sku = dbProduct.sku;
        stockDeductions.push({ productId: dbProduct._id, title: dbProduct.title, qty });
      }

      subtotal += price * qty;
      normalizedItems.push({
        product: item.product || undefined,
        title,
        sku,
        image,
        price,
        quantity: qty,
      });
    }

    // Atomically deduct stock for each ordered product
    const appliedDeductions = [];
    for (const d of stockDeductions) {
      const updated = await Product.findOneAndUpdate(
        { _id: d.productId, stock: { $gte: d.qty } },
        { $inc: { stock: -d.qty } },
        { new: true }
      );
      if (!updated) {
        for (const prev of appliedDeductions) {
          await Product.updateOne({ _id: prev.productId }, { $inc: { stock: prev.qty } });
        }
        return res.status(400).json({
          message: `Insufficient stock available for "${d.title}"`,
        });
      }
      appliedDeductions.push(d);
    }

    // SehgalMotors.PK exact add-on pricing from screenshots
    const addOnsTotal =
      (addOns.insuredShipping ? 100 : 0) +
      (addOns.extendedReturn ? 200 : 0) +
      (addOns.extraSafeBox ? 80 : 0);

    const shippingFee = 150; // Standard shipping Rs. 150
    const total = subtotal + addOnsTotal + shippingFee;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user ? req.user._id : null,
      customerInfo,
      items: normalizedItems,
      addOns: {
        insuredShipping: Boolean(addOns.insuredShipping),
        extendedReturn: Boolean(addOns.extendedReturn),
        extraSafeBox: Boolean(addOns.extraSafeBox),
      },
      subtotal,
      addOnsTotal,
      shippingFee,
      total,
      paymentMethod,
    });

    // Generate PDF invoice & store in Cloudinary (or local fallback)
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    try {
      const { url } = await createAndStoreInvoice(order, baseUrl);
      order.invoiceUrl = url;
    } catch (invErr) {
      console.error('Invoice generation warning:', invErr.message);
    }

    // Direct Brevo email fallback (n8n also handles email/WhatsApp/AI analysis)
   // const emailed = await sendOrderInvoiceEmail(order);
    // if (emailed) order.invoiceEmailSent = true;
    await order.save();

    // Trigger n8n workflows asynchronously (non-blocking)
    await notifyOrderAutomations(order);

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/mine — Logged-in user's orders & invoices
router.get('/mine', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { 'customerInfo.email': req.user.email }],
    }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/track/:orderNumber — Public shipment tracker
router.get('/track/:orderNumber', async (req, res, next) => {
  try {
    const order = await Order.findOne({
      orderNumber: req.params.orderNumber.trim().toUpperCase(),
    }).select('orderNumber status trackingNumber createdAt total paymentMethod items customerInfo.city customerInfo.firstName invoiceUrl');

    if (!order) {
      return res.status(404).json({ message: 'No order found with that order number' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id/invoice-pdf — Stream PDF invoice directly
router.get('/:id/invoice-pdf', async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const pdfBuffer = await generateInvoicePDFBuffer(order);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="invoice-${order.orderNumber}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders — Admin list all orders
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'ALL' ? { status } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email');
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// PUT /api/orders/:id/status — Admin update status / tracking number
router.put('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { status, trackingNumber } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (status) order.status = status;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    await order.save();

    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:id/retrigger-n8n — Admin manually trigger n8n AI analysis / invoices
router.post('/:id/retrigger-n8n', protect, adminOnly, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const sent = await triggerN8nWorkflow('order-analysis', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      customerInfo: order.customerInfo,
      items: order.items,
      total: order.total,
      paymentMethod: order.paymentMethod,
    });

    res.json({
      triggered: sent,
      message: sent
        ? 'Order sent to n8n for AI analysis'
        : 'n8n webhook URL is offline or not configured in server/.env',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
