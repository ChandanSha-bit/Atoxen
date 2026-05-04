const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    aliases:     [String],
    cas:         String,
    safety:      { type: String, enum: ['Safe', 'Moderate', 'Harmful'], required: true },
    description: String,
    sideEffects: String,
    explanation: String,
    sources:     [String],   // 'FDA IID', 'ECHA', 'CIR'
  },
  { timestamps: true }
);

ingredientSchema.index({ name: 'text', aliases: 'text' });

module.exports = mongoose.model('Ingredient', ingredientSchema);
