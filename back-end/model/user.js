const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName:  { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  terms:     { type: String, required: true },

  // Avatar field for profile image
  profileImage: {
    type: String,   // store hashed filename or full URL
    default: "",    // empty until user uploads
  },

  resetToken: {
    token: String,
    used: { type: Boolean, default: false },
    expiresAt: Date
  }
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
 