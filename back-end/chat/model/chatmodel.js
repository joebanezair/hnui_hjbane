const mongoose = require('mongoose');

const validTypes = ["Like", "Unlike", "Haha", "Proud", "Heart"]; //  "Like" | "Unlike" | "Haha" | "Proud" | "Heart";

const ChatSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  content: {
    type: String,
    trim: true,
    required: true,
  },
  media: {
    type: String, // optional image/file URL
    default: "",
  },
  // ✅ Add replyTo so replies can be linked to another message
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chatdata',
    default: null,
  },
  reactions: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      // emoji: { type: String }, // actual emoji character 👍 ❤️ 😂 😮
      type: {
        type: String,
        enum: validTypes, // restrict to allowed types
      },
    },
  ],
  readAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true }); // createdAt, updatedAt

module.exports = mongoose.model('Chatdata', ChatSchema);
