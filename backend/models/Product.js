const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    brand:       { type: String, trim: true },
    category:    { type: String, trim: true },   // food / cosmetic / personal_care
    barcode:     { type: String, index: true },
    aliases:     [String],                        // alternate names for fuzzy match
    ingredients: [String],                        // ingredient name list
    imageUrl:    String,
    country:     { type: String, default: 'India' },
  },
  { timestamps: true }
);

// Text index for fuzzy search
productSchema.index({ name: 'text', brand: 'text', aliases: 'text' });

module.exports = mongoose.model('Product', productSchema);
