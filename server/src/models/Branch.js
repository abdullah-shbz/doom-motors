const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: {
      type: String,
      enum: ['Lahore', 'Rawalpindi', 'Faisalabad', 'Sialkot', 'Multan'],
      required: true,
    },
    type: {
      type: String,
      enum: ['Accessories', 'PPF & Detailing'],
      required: true,
    },
    subtitle: { type: String, default: 'Accessories & Modification' },
    address: { type: String, required: true },
    hours: { type: String, default: 'Open 10:00 AM – 9:00 PM, all week' },
    phones: [{ type: String }],
    whatsapp: { type: String, default: '923111222357' },
    mapsUrl: { type: String, default: '' },
    isNewBranch: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Branch', branchSchema);
