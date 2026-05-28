const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// This defines the structure of a user account inside your cloud MongoDB database
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String, unique: true, sparse: true }, // ADDED: Stores user phone numbers safely
  role: { type: String, default: 'user' },
  badges: [{ type: String }], // Holds earned app badges
  savedCafes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cafe' }], // Holds favorited cafes

  // ADDED: Tracks the recovery OTP states securely
  resetPasswordOtp: { type: String },
  resetPasswordExpires: { type: Date }
}, { timestamps: true });

// SECURITY HOOK: Right before saving a user, automatically encrypt the password
// UPDATED: Removed 'next' callback parameter to fix the async runtime crash
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// HELPER: Used during login to verify if the passwords match
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);