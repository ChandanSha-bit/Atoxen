const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({
  name:        String,
  rawName:     String,
  status:      { type: String, enum: ['Safe', 'Moderate', 'Harmful', 'Unknown'] },
  description: String,
  sideEffects: String,
  explanation: String,
  cas:         String,
  matched:     Boolean,
}, { _id: false });

const scanSchema = new mongoose.Schema(
  {
    userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    batchId:  { type: String, required: true, unique: true },
    product:  { type: String, default: null },   // detected product name
    imageUrl: { type: String },
    rawText:  { type: String },
    ingredients: [ingredientSchema],
    score:    { type: Number, min: 0, max: 100 },
    summary: {
      total:    Number,
      safe:     Number,
      moderate: Number,
      harmful:  Number,
      unknown:  Number,
    },
    disclaimer: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Scan', scanSchema);
