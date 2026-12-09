const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const vehicleFitSchema = new mongoose.Schema(
  {
    make: String,
    model: String,
    yearFrom: Number,
    yearTo: Number,
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    sku: { type: String, required: true, unique: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: 0 },
    category: { type: String, required: true, index: true },
    subCategory: { type: String, default: '' },
    brand: { type: String, default: 'Maximus' },
    images: [{ type: String }],
    stock: { type: Number, default: 15, min: 0 },
    rating: { type: Number, default: 4.7 },
    reviewCount: { type: Number, default: 0 },
    reviews: [reviewSchema],
    compatibleVehicles: [vehicleFitSchema],
    isTrending: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isFlashSale: { type: Boolean, default: false },
    dealTag: {
      type: String,
      enum: ['', 'half-price', '60-off', 'under-999', 'under-799'],
      default: '',
    },
    hornTone: { type: String, default: '' },
    description: { type: String, default: '' },
    keyFeatures: [{ type: String }],
    specificFeatures: {
      material: { type: String, default: '' },
      quality: { type: String, default: '' },
      performance: { type: String, default: '' },
    },
    benefits: [{ type: String }],
    installSteps: [{ type: String }],
    availableBranches: [{ type: String }],
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text', category: 'text', brand: 'text', sku: 'text' });

module.exports = mongoose.model('Product', productSchema);
