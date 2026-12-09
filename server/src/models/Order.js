const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    title: { type: String, required: true },
    sku: String,
    image: String,
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerInfo: {
      email: { type: String, required: true },
      phone: { type: String, required: true },
      whatsappActive: { type: Boolean, default: true },
      whatsappUpdates: { type: Boolean, default: false },
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, default: '' },
      country: { type: String, default: 'Pakistan' },
    },
    items: [orderItemSchema],
    addOns: {
      insuredShipping: { type: Boolean, default: false }, // Rs. 100
      extendedReturn: { type: Boolean, default: false },  // Rs. 200
      extraSafeBox: { type: Boolean, default: false },    // Rs. 80
    },
    subtotal: { type: Number, required: true },
    addOnsTotal: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 150 },
    total: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['COD', 'Bank Transfer', 'Card'],
      default: 'COD',
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    trackingNumber: { type: String, default: '' },
    invoiceUrl: { type: String, default: '' },
    invoiceEmailSent: { type: Boolean, default: false },
    whatsappInvoiceSent: { type: Boolean, default: false },
    aiAnalysis: {
      riskLevel: { type: String, enum: ['Pending', 'Low', 'Medium', 'High'], default: 'Pending' },
      summary: { type: String, default: '' },
      recommendedAction: { type: String, default: '' },
      analyzedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
