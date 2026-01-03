const express = require('express');
const GigSave = require('../model/gig-save'); // model for saved gigs
const authen = require("../middleware/auth"); // JWT/session middleware
const router = express.Router();

// ✅ Save a gig (only once per user)
router.post('/:id/savegig', authen, async (req, res) => {
    try {
        const gigId = req.params.id;
        const ownerId = req.user._id;

        // Check if this user already saved the gig
        const existingSave = await GigSave.findOne({ gigId, ownerId });
        if (existingSave) {
            return res.status(400).json({ error: "You have already saved this gig" });
        }

        const savingGig = new GigSave({
            gigId,
            ownerId,
        });

        await savingGig.save();
        return res.status(201).json({ success: true, savingGig });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Server Error" });
    }
});

// Get saved gigs for a user
router.get("/:id/savegig", authen, async (req, res) => {
    try {
        const gigId = req.params.id;
        const ownerId = req.user._id;

        const savedGig = await GigSave.find({ gigId, ownerId })
            .sort({ createdAt: -1 })
            .lean();

        return res.json(savedGig);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Server error" });
    }
});

// ❌ Remove saved gig
router.delete("/:id/savegig", authen, async (req, res) => {
    try {
        const gigId = req.params.id;
        const ownerId = req.user._id;

        const savedGig = await GigSave.findOne({ gigId, ownerId });
        if (!savedGig) {
            return res.status(404).json({ error: "Saved gig not found" });
        }

        await savedGig.deleteOne();
        return res.json({ success: true, message: "Gig removed from saved list" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Server error" });
    }
});

// 📊 Count how many times a gig has been saved
router.get("/:id/savegig/count", authen, async (req, res) => {
    try {
        const gigId = req.params.id;

        const count = await GigSave.countDocuments({ gigId });
        return res.json({ gigId, count });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
