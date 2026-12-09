const express = require('express');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { isCloudinaryConfigured, uploadBufferToCloudinary } = require('../config/cloudinary');

const router = express.Router();

// GET /api/products — Public catalog with filters, vehicle fitment, deal zone & sorting
router.get('/', async (req, res, next) => {
  try {
    const {
      category,
      subCategory,
      search,
      dealTag,
      trending,
      bestSeller,
      flashSale,
      make,
      model,
      year,
      brand,
      minPrice,
      maxPrice,
      sort = 'featured',
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {};
    if (category && category !== 'ALL') {
      filter.category = { $regex: new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
    }
    if (subCategory) {
      filter.subCategory = { $regex: new RegExp(subCategory, 'i') };
    }
    if (dealTag) {
      if (dealTag === 'under-799') filter.price = { $lte: 799 };
      else if (dealTag === 'under-999') filter.price = { $lte: 999 };
      else filter.dealTag = dealTag;
    }
    if (trending === 'true') filter.isTrending = true;
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (flashSale === 'true') filter.isFlashSale = true;
    if (brand) filter.brand = { $regex: new RegExp(brand, 'i') };

    if (minPrice || maxPrice) {
      filter.price = filter.price || {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      const rx = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { category: rx }, { brand: rx }, { sku: rx }];
    }

    if (make || model || year) {
      const elem = {};
      if (make) elem.make = new RegExp(make, 'i');
      if (model) elem.model = new RegExp(model, 'i');
      if (year) {
        const y = Number(year);
        elem.yearFrom = { $lte: y };
        elem.yearTo = { $gte: y };
      }
      filter.compatibleVehicles = { $elemMatch: elem };
    }

    const sortMap = {
      featured: { isTrending: -1, isBestSeller: -1, createdAt: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      newest: { createdAt: -1 },
      rating: { rating: -1 },
    };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortMap[sort] || sortMap.featured)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:slugOrId
router.get('/:slugOrId', async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(slugOrId);
    const product = isObjectId
      ? await Product.findById(slugOrId)
      : await Product.findOne({ slug: slugOrId.toLowerCase() });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
    }).limit(4);

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
});

// POST /api/products/:id/reviews — Logged-in customer review
router.post('/:id/reviews', protect, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.reviews.unshift({
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating) || 5,
      comment: comment || 'Great product!',
    });
    product.reviewCount = product.reviews.length;
    product.rating = Number(
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(2)
    );

    await product.save();
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

// POST /api/products/upload-image — Admin Cloudinary image upload
router.post('/upload-image', protect, adminOnly, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' });
    if (!isCloudinaryConfigured()) {
      return res.status(400).json({
        message: 'Cloudinary keys are not configured in server/.env. Paste a direct image URL or configure Cloudinary.',
      });
    }
    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'sehgalmotors/products',
      resource_type: 'image',
    });
    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    next(err);
  }
});

// POST /api/products — Admin create product
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const data = req.body;
    const slug =
      data.slug ||
      `${(data.title || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const sku = data.sku || `SM-${Math.floor(100000 + Math.random() * 900000)}`;

    const product = await Product.create({
      ...data,
      slug,
      sku,
      images: data.images?.length ? data.images : ['/images/product-placeholder.svg'],
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id — Admin update product
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id — Admin delete product
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
