const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, default: 'Lahore' },
    type: {
      type: String,
      enum: ['General Inquiry', 'PPF Quote', 'Products on Demand', 'Corporate Order'],
      default: 'General Inquiry',
    },
    vehicleInfo: { type: String, default: '' },
    message: { type: String, required: true },
    status: { type: String, enum: ['New', 'Reviewed', 'Resolved'], default: 'New' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
