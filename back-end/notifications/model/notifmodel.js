const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true, // who receives the notification
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true, // who triggered the action
  },
  type: {
    type: String,
    enum: [
      'like',
      'comment',
      'reaction',
      'message',
      'follow',
      'mention',
      'system'
    ],
    required: true,
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false, // ID of post, message, comment, etc.
  },
  entityType: {
    type: String,
    enum: ['post', 'comment', 'message', 'profile', 'gig'],
    required: false,
  },
  content: {
    type: String,
    trim: true,
    default: "", // optional text like "Alice liked your post"
  },
  isRead: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true }); // createdAt, updatedAt

module.exports = mongoose.model('Notification', notificationSchema);
