const mongoose = require("mongoose");

// Define schema for tracking gig pickups
const GigPickupSchema = new mongoose.Schema({
  gig: {
    type: mongoose.Schema.Types.ObjectId, // Reference to the gig being picked up
    ref: "Gig",                           // Points to the Gig model
    required: true                        // Must always be provided
  },
  user: {
    type: mongoose.Schema.Types.ObjectId, // Reference to the user who picked up the gig
    ref: "User",                          // Points to the User model
    required: true                        // Must always be provided
  },
  pickedAt: {
    type: Date,                           // Timestamp of when the pickup occurred
    default: Date.now                     // Defaults to current date/time
  },
  status: {
    type: String,                         // Current state of the pickup
    enum: ["active", "completed", "cancelled"], // Allowed values only
    default: "active"                     // Default state when created
  },
  notes: { 
    type: String                          // Optional field for extra info (e.g., instructions, remarks)
  }
});

// Export the model so it can be used in routes/services
module.exports = mongoose.model("GigPickup", GigPickupSchema);
