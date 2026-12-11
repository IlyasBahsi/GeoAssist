const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coordinates) => coordinates.length === 2,
          message: 'A GeoJSON Point must have longitude and latitude coordinates'
        }
      }
    }
  },
  { timestamps: true }
);

locationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Location', locationSchema);
