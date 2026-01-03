const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  path: { type: String, required: true },
  url: { type: String } // optional public URL if you host files elsewhere
}, { _id: false });

const GigSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  price: { type: String },
  currency: { type: String, default: 'USD' },
  address: { type: String },
  city: { type: String },
  zipcode: { type: String },
  files: { type: [FileSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
  maxPickups: {type: String},

  // Author of the gig
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // Status of the gig
  statusDefault: {
    type: String,
    enum: ["open-for-any", "to-be-approved", "closed"],
    default: "open-for-any"
  },
  postType: {
    type: String,
    enum: ["gig", "book", "sell", "drive"],
    default: "gig"
  }
  // limit to 1 by default, can be changed per gig
  
});

module.exports = mongoose.model('Gig', GigSchema);



