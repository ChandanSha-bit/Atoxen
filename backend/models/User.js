const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName:          { type: String, required: true, trim: true },
    email:             { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash:      { type: String, required: true },
    role:              { type: String, enum: ['user', 'clinician', 'admin'], default: 'user' },
    organization:      { type: String, default: '' },
    isVerified:        { type: Boolean, default: false },
    verificationToken: { type: String },
    resetToken:        { type: String },
    resetTokenExpiry:  { type: Date },
    settings: {
      openaiKey:      { type: String, default: '' },
      language:       { type: String, default: 'English' },
      aiExplanations: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

// Safe public profile (no password)
userSchema.methods.toPublic = function () {
  return {
    id:           this._id,
    fullName:     this.fullName,
    email:        this.email,
    role:         this.role,
    organization: this.organization,
    isVerified:   this.isVerified,
    settings:     this.settings || {},
    createdAt:    this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
