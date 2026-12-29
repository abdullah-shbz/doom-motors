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

const CHAT_STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'at', 'by', 'from',
  'is', 'are', 'was', 'were', 'be', 'do', 'does', 'did', 'have', 'has', 'had', 'can', 'could',
  'will', 'would', 'should', 'you', 'your', 'me', 'my', 'we', 'our', 'it', 'this', 'that',
  'i', 'am', 'hi', 'hello', 'hey', 'please', 'pls', 'plz', 'thanks', 'thank', 'ok', 'okay',
  'what', 'which', 'who', 'where', 'when', 'how', 'many', 'much', 'all', 'any', 'some', 'more',
  'show', 'list', 'give', 'tell', 'find', 'search', 'need', 'want', 'looking', 'buy', 'get',
  'price', 'prices', 'cost', 'rate', 'rates', 'total', 'count', 'stock', 'available', 'item',
  'items', 'product', 'products', 'catalog', 'catalogue', 'store', 'shop', 'website', 'doom',
  'motors', 'rs', 'pkr', 'order', 'track', 'tracking', 'shipping', 'delivery', 'return',
  'policy', 'branch', 'branches', 'location', 'address', 'timing', 'timings', 'hours', 'phone',
  'whatsapp', 'number', 'contact', 'salam', 'assalam', 'assalamualaikum', 'alaikum', 'aoa',
  'bhai', 'yaar', 'sir', 'bro', 'kya', 'hai', 'hain', 'ho', 'he', 'ka', 'ki', 'ke', 'k', 'ko',
  'se', 'pe', 'par', 'liye', 'chahiye', 'chahye', 'milega', 'milegi', 'mil', 'jata', 'jati',
  'bata', 'batao', 'bta', 'btain', 'dikhao', 'dikha', 'kitna', 'kitne', 'kitni', 'ap', 'aap',
  'apke', 'paas', 'pas', 'mein', 'me', 'na', 'nahi', 'nhi', 'koi', 'sab', 'saare', 'sare',
]);

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const extractSearchTerms = (raw) => {
  const tokens = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^-+|-+$/g, ''))
    .filter((t) => t.length >= 2 && !CHAT_STOP_WORDS.has(t));
  return [...new Set(tokens)].slice(0, 6);
};

router.use(verifyN8nSecret);

// GET /api/webhooks/n8n/catalog-summary?q=<customerMessage> - Used by Workflow 01 (Chatwoot AI Support Chatbot)
router.get('/catalog-summary', async (req, res, next) => {
  try {
    const projection = 'title sku price category brand stock slug';
    const rawQuery = String(req.query.q || '').trim().slice(0, 500);
    const orderMatch = rawQuery.match(/SM-[A-Z0-9]{4,10}/i);
    const detectedOrderNumber = orderMatch ? orderMatch[0].toUpperCase() : '';

    // Exclude order numbers from product search terms so order-only messages skip catalog regex scans
    const terms = extractSearchTerms(rawQuery).filter(
      (t) => !/^sm-[a-z0-9]{4,10}$/i.test(t)
    );
    const searchQuery = terms.join(' ');
    const isSearchResult = terms.length > 0;
    const resultLimit = isSearchResult ? 15 : 10;

    const searchProducts = async () => {
      if (!isSearchResult) {
        const sample = await Product.find({ stock: { $gt: 0 } })
          .select(projection)
          .limit(resultLimit)
          .lean();
        if (sample.length > 0) return sample;
        return Product.find().select(projection).limit(resultLimit).lean();
      }

      // 1) Try MongoDB text index first for fast relevance-ranked search across all products
      let matches = [];
      try {
        matches = await Product.find(
          { $text: { $search: searchQuery } },
          {
            title: 1,
            sku: 1,
            price: 1,
            category: 1,
            brand: 1,
            stock: 1,
            slug: 1,
            score: { $meta: 'textScore' },
          }
        )
          .sort({ score: { $meta: 'textScore' } })
          .limit(resultLimit)
          .lean();
      } catch (_err) {
        matches = [];
      }

      // 2) Fallback regex search for SKUs, partial words, or if text search returned no hits
      if (matches.length === 0) {
        const regexPatterns = terms.map((t) => new RegExp(escapeRegex(t), 'i'));
        const fields = ['title', 'brand', 'category', 'sku'];
        const andQuery = {
          $and: regexPatterns.map((rx) => ({
            $or: fields.map((f) => ({ [f]: rx })),
          })),
        };
        matches = await Product.find(andQuery).select(projection).limit(resultLimit).lean();

        if (matches.length === 0 && regexPatterns.length > 1) {
          const orQuery = {
            $or: regexPatterns.flatMap((rx) => fields.map((f) => ({ [f]: rx }))),
          };
          matches = await Product.find(orQuery).select(projection).limit(resultLimit).lean();
        }
      }

      return matches;
    };

    const [totalProducts, categoryRows, products, branches, orderDoc] = await Promise.all([
      Product.countDocuments(),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 15 },
      ]),
      searchProducts(),
      Branch.find().select('name city type address phones hours').lean(),
      detectedOrderNumber
        ? Order.findOne({ orderNumber: detectedOrderNumber })
            .select('orderNumber status total paymentMethod trackingNumber createdAt customerInfo.city items')
            .lean()
        : Promise.resolve(null),
    ]);

    const categories = categoryRows.map((row) => ({
      category: row._id || 'Uncategorized',
      count: row.count,
    }));

    const orderLookup = detectedOrderNumber
      ? {
          requestedOrderNumber: detectedOrderNumber,
          found: Boolean(orderDoc),
          order: orderDoc || null,
        }
      : null;

    res.json({
      totalProducts,
      searchQuery,
      isSearchResult,
      categories,
      products,
      branches,
      orderLookup,
    });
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

// GET /api/webhooks/n8n/orders-snapshot - Used by Workflow 02
router.get('/orders-snapshot', async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(30);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// POST /api/webhooks/n8n/order-analysis - Saves AI order analysis back to MongoDB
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

// POST /api/webhooks/n8n/invoice-status - Updates Email / WhatsApp invoice delivery flags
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