const mongoose = require('mongoose');

// ✅ Reaction Schema
const ReactionSchema = new mongoose.Schema({
  // The gig being reacted to
  gig: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Gig",
    required: true
  },

  // The user who reacted
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // Type of reaction
  type: {
    type: String,
    enum: ["Like", "Unlike", "Haha", "Proud", "Heart"],
    required: true
  },

  // Timestamp of the reaction
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ✅ Prevent duplicate reactions of the same type by the same user on the same gig
ReactionSchema.index({ gig: 1, user: 1, type: 1 }, { unique: true });

module.exports = mongoose.model("Reaction", ReactionSchema);
