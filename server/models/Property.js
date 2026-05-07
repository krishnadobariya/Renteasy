const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  deposit: { type: Number, required: true },
  propertyType: { type: String, enum: ['1BHK', '2BHK', '3BHK', 'PG', 'Room'], required: true },
  furnished: { type: String, enum: ['furnished', 'semi-furnished', 'unfurnished'], required: true },
  amenities: [{ type: String }],
  rules: {
    bachelorAllowed: { type: Boolean, default: true },
    petsAllowed: { type: Boolean, default: false },
    familyOnly: { type: Boolean, default: false }
  },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },
  address: { type: String, required: true },
  images: [{ type: String }],
  video: { type: String },
  status: { type: String, enum: ['available', 'rented'], default: 'available' },
  isVerified: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

propertySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Property', propertySchema);
