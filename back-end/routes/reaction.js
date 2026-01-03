const express = require('express');
const router = express.Router();
const Reaction = require('../model/reaction'); // adjust path as needed
// optional, if you want to validate gig existence
const authen = require('../middleware/auth');
const mongoose = require('mongoose');
const User = require('../model/user');



// ✅ Create or update a reaction
router.post('/:gigId/react', authen, async (req, res) => {
    try {
        const { type } = req.body;
        const { gigId } = req.params;
        const userId = req.user._id; // assuming auth middleware attaches user

        // Validate reaction type
        const validTypes = ["Like", "Unlike", "Haha", "Proud", "Heart"];
        if (!validTypes.includes(type)) {
            return res.status(400).json({ error: "Invalid reaction type" });
        }

        // Upsert reaction (replace if user already reacted with same type)
        const reaction = await Reaction.findOneAndUpdate(
            { gig: gigId, user: userId },
            { type, createdAt: Date.now() },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        res.json({ success: true, reaction });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

// ✅ Remove a reaction
router.delete('/:gigId/react', authen, async (req, res) => {
    try {
        const { gigId } = req.params;
        const userId = req.user._id;

        const deleted = await Reaction.findOneAndDelete({ gig: gigId, user: userId });
        if (!deleted) {
            return res.status(404).json({ error: "Reaction not found" });
        }

        res.json({ success: true, message: "Reaction removed" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

// ✅ Get all reactions for a gig
router.get('/:gigId/reactions', async (req, res) => {
    try {
        const { gigId } = req.params;
        const reactions = await Reaction.find({ gig: gigId });
        res.json({ success: true, reactions });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

// router.get('/:gigId/reactions', async (req, res) => {
//   try {
//     const { gigId } = req.params;

//     // Single query with populate
//     const reactions = await Reaction.find({ gig: gigId })
//       .populate('user', 'firstName lastName email profileImage');

//     res.json({ success: true, reactions });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// });


router.get('/:gigId/reactions/counts', async (req, res) => {
  try {
    const { gigId } = req.params;

    // Check if gigId is a valid ObjectId
    const isObjectId = mongoose.Types.ObjectId.isValid(gigId);

    // Match stage depends on schema type
    const matchStage = isObjectId
      ? { gig: new mongoose.Types.ObjectId(gigId) }
      : { gig: gigId }; // fallback if schema stores gig as string

    const counts = await Reaction.aggregate([
      { $match: matchStage },
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);

    const normalized = counts.map(c => ({ type: c._id, count: c.count }));

    res.json({ success: true, counts: normalized });
  } catch (err) {
    console.error("Error in counts route:", err);
    res.status(500).json({ error: "Server error while fetching counts" });
  }
});

// count reactions ::
// counting users
router.get('/:gigId/countreactions', async (req, res) => {
  try {
    // const count = await User.countDocuments();
    const reactions = await Reaction.countDocuments();
    res.json({ totalReactions : reactions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to count users' });
  }
}); 
// count reactions ::

// ✅ Get all reactions for a gig, including user info
// router.get('/:gigId/reactions', async (req, res) => {
//   try {
//     const { gigId } = req.params;

//     // 🔽 This is where you use populate
//     const reactions = await Reaction.find({ gig: gigId }).populate('user', 'username profileImage');

//     res.json({ success: true, reactions });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// });


// ✅ Get current user's reaction for a gig
router.get('/:gigId/user', authen, async (req, res) => {
    try {
        const { gigId } = req.params;
        const userId = req.user._id;

        const reaction = await Reaction.findOne({ gig: gigId, user: userId });
        res.json({ success: true, type: reaction ? reaction.type : null });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
