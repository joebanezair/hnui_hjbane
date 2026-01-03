const mongoose = require("mongoose");

// Define schema for tracking saved gigs
const GigSaveSchema = new mongoose.Schema({
  gigId: {
    type: mongoose.Schema.Types.ObjectId, // Reference to the gig being saved
    ref: "Gig",
    required: true
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId, // Reference to the user who saved the gig
    ref: "User",
    required: true
  },
  savedAt: {
    type: Date, // Timestamp of when the save occurred
    default: Date.now
  },
});

// Export the model so it can be used in routes/services
module.exports = mongoose.model("GigSave", GigSaveSchema);
