const mongoose = require('mongoose');

const TheaterSchema = new mongoose.Schema({
  theaterId: {
    type: Number,
    required: true
  },
  location: {
    address: {
      street1: { type: String, required: true },
      street2: { type: String, default: null }, // optional, nullable
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipcode: { type: String, required: true }
    },
    geo: {
      type: {
        type: String,
        enum: ['Point'], // GeoJSON type
        required: true
      },
      coordinates: {
        type: [Number],  // array of numbers: [longitude, latitude]
        required: true
      }
    }
  }
});

// Optional: create 2dsphere index for geospatial queries
TheaterSchema.index({ 'location.geo': '2dsphere' });

module.exports = mongoose.model('Theater', TheaterSchema);
