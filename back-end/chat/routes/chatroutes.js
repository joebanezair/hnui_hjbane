const express = require('express');
const router = express.Router();
const Chatdata = require('../model/chatmodel');
const authen = require('../../middleware/auth');

const validTypes = ["Like", "Unlike", "Haha", "Proud", "Heart"];

// ✅ Create a message (supports replyTo)
router.post('/:receiverId', authen, async (req, res) => {
  try {
    const { receiverId } = req.params;
    const { content, media, replyTo } = req.body;
    const sender = req.user._id;

    const message = await Chatdata.create({
      sender,
      receiver: receiverId,
      content,
      media,
      replyTo: replyTo || null,
    });

    // populate sender/receiver for UI
    await message.populate('sender', 'firstName lastName profileImage');
    await message.populate('receiver', 'firstName lastName profileImage');

    // populate replyTo if present
    if (message.replyTo) {
      await message.populate({
        path: 'replyTo',
        select: 'content sender',
        populate: { path: 'sender', select: 'firstName lastName profileImage' },
      });
    }

    res.json({ success: true, message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ✅ Get all messages between current user and another user (with pagination)
router.get('/:userId', authen, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUser = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const query = {
      $or: [
        { sender: currentUser, receiver: userId },
        { sender: userId, receiver: currentUser }
      ]
    };

    const messages = await Chatdata.find(query)
      .populate('sender', 'firstName lastName profileImage')
      .populate('receiver', 'firstName lastName profileImage')
      .populate({
        path: 'replyTo',
        select: 'content sender',
        populate: { path: 'sender', select: 'firstName lastName profileImage' },
      })
      .populate({
        path: 'reactions.user',
        select: 'firstName lastName email profileImage',
      })
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Chatdata.countDocuments(query);
    const hasMore = total > page * limit;

    res.json({ success: true, messages, hasMore });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ✅ Update a message (only sender can edit)
router.put('/:id', authen, async (req, res) => {
  try {
    const { id } = req.params;
    const { content, media } = req.body;
    const userId = req.user._id;

    const message = await Chatdata.findOneAndUpdate(
      { _id: id, sender: userId },
      { content, media, updatedAt: Date.now() },
      { new: true }
    );

    if (!message) return res.status(404).json({ success: false, error: "Message not found or not authorized" });
    res.json({ success: true, message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ✅ Delete a message (only sender can delete)
router.delete('/:id', authen, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const deleted = await Chatdata.findOneAndDelete({ _id: id, sender: userId });
    if (!deleted) return res.status(404).json({ success: false, error: "Message not found or not authorized" });

    res.json({ success: true, message: "Message deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ✅ Mark message as read
router.put('/:id/read', authen, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Chatdata.findOneAndUpdate(
      { _id: id, receiver: userId },
      { readAt: Date.now() },
      { new: true }
    );

    if (!message) return res.status(404).json({ success: false, error: "Message not found or not authorized" });
    res.json({ success: true, message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ✅ React to a message (add/update emoji reaction)
router.post('/:id/react', authen, async (req, res) => {
  try {
    const { id } = req.params;
    const { emoji, type } = req.body;
    const userId = req.user._id;

    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, error: "Invalid reaction type" });
    }

    const message = await Chatdata.findById(id);
    if (!message) {
      return res.status(404).json({ success: false, error: "Message not found" });
    }

    if (!message.reactions) {
      message.reactions = [];
    }

    const existingReaction = message.reactions.find(
      (r) => r.user.toString() === userId.toString()
    );

    if (existingReaction) {
      existingReaction.emoji = emoji;
      existingReaction.type = type;
    } else {
      message.reactions.push({ user: userId, emoji, type });
    }

    await message.save();

    // repopulate reactions with user info
    await message.populate("reactions.user", "firstName lastName email profileImage");

    res.json({ success: true, reactions: message.reactions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ✅ Remove a reaction (only the reactor can remove their own)
router.delete('/:id/react', authen, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Chatdata.findById(id);
    if (!message) {
      return res.status(404).json({ success: false, error: "Message not found" });
    }

    if (!message.reactions) {
      message.reactions = [];
    }

    // filter out the current user's reaction
    const newReactions = message.reactions.filter(
      (r) => r.user.toString() !== userId.toString()
    );

    // if nothing changed, user had no reaction
    if (newReactions.length === message.reactions.length) {
      return res.status(404).json({ success: false, error: "Reaction not found" });
    }

    message.reactions = newReactions;
    await message.save();

    // repopulate reactions with user info
    await message.populate("reactions.user", "firstName lastName email profileImage");

    res.json({ success: true, reactions: message.reactions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


module.exports = router;
