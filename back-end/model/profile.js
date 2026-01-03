const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  userData: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  age: {
    type: Number,
    min: 0,
    max: 120,
  },

  gender: {
    type: String,
    enum: ["male", "female", "other", "prefer_not_to_say"],
    default: "prefer_not_to_say",
  },

  birthdate: {
    type: Date,
  },

  contact: {
    type: String,
  },

  address: {
    type: String,
  },

  city: {
    type: String,
  },

  zipcode: {
    type: String,
  }
});

module.exports = mongoose.model('Profile', profileSchema);
