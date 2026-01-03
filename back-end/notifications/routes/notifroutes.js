const express = require('express');
const router = express.Router();
const Notification = require('../model/notification');
const authen = require('../middleware/auth');

// ✅ Create a notification
router.post('/', authen, async (req, res) => {
  try {
    const { recipient, type, entityId, entityType, content } = req.body;
    const sender = req.user._id;

    const notification = await Notification.create({
      recipient,
      sender,
      type,
      entityId,
      entityType,
      content
    });

    res.json({ success: true, notification });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while creating notification" });
  }
});

// ✅ Get all notifications for current user
router.get('/', authen, async (req, res) => {
  try {
    const userId = req.user._id;

    const notifications = await Notification.find({ recipient: userId })
      .populate('sender', 'firstName lastName profileImage')
      .sort({ createdAt: -1 });

    res.json({ success: true, notifications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while fetching notifications" });
  }
});

// ✅ Mark a notification as read
router.put('/:id/read', authen, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipient: userId },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ error: "Notification not found or not authorized" });
    }

    res.json({ success: true, notification });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while marking as read" });
  }
});

// ✅ Delete a notification
router.delete('/:id', authen, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const deleted = await Notification.findOneAndDelete({ _id: id, recipient: userId });
    if (!deleted) {
      return res.status(404).json({ error: "Notification not found or not authorized" });
    }

    res.json({ success: true, message: "Notification deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while deleting notification" });
  }
});

// ✅ Get unread notifications count
router.get('/unread/count', authen, async (req, res) => {
  try {
    const userId = req.user._id;
    const count = await Notification.countDocuments({ recipient: userId, isRead: false });

    res.json({ success: true, count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while counting unread notifications" });
  }
});

module.exports = router;
