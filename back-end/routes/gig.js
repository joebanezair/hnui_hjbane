const path = require('path');
const fs = require('fs');
const express = require('express');
const multer = require('multer');
const Gig = require('../model/gig');
const authen = require("../middleware/auth"); // JWT/session middleware
const router = express.Router();
const Comment = require("../model/comment");
const User = require('../model/user');

// new -- 
const GigPickup = require("../model/gig-pickup");

// --------------------
// Uploads directory
// --------------------
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// --------------------
// Multer configuration
// --------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safe = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
    cb(null, safe);
  }
});
const upload = multer({ storage });

// --------------------
// Routes
// --------------------

// ✅ Create gig (protected)
router.post('/', authen, upload.array('files'), async (req, res) => {
  try {
    const { title, description, price, currency, address, city, zipcode, maxPickups } = req.body;
    if (!title) return res.status(400).json({ error: 'title is required' });

    // Map uploaded files
    const files = (req.files || []).map(f => ({
      originalName: f.originalname,
      mimeType: f.mimetype,
      size: f.size,
      path: f.path,
      url: `/uploads/${path.basename(f.path)}`
    }));

    // ✅ Create new gig document
    const gig = new Gig({
      title,
      description,
      price,
      currency,
      address,
      city,
      zipcode,
      files,
      author: req.user.id,
      maxPickups // keep as string if schema says String, or cast to Number if schema says Number
    });

    await gig.save();
    return res.status(201).json({ success: true, gig });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});


// 📖 List gigs (public)
router.get('/', async (req, res) => {
  try {
    const gigs = await Gig.find().sort({ createdAt: -1 }).lean();
    // return res.json({ gigs });
    return res.json(gigs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

// 📖 Get single gig (public)
router.get('/:id', async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id).lean();
    if (!gig) return res.status(404).json({ error: 'not found' });
    return res.json({ gig });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

// ✏️ Update gig (protected, only owner)
// router.put('/:id', authen, upload.array('files'), async (req, res) => {
//   try {
//     const gig = await Gig.findById(req.params.id);
//     if (!gig) return res.status(404).json({ error: 'not found' });

//     if (gig.author.toString() !== req.user.id) {
//       return res.status(403).json({ error: 'not authorized' });
//     }

//     // Update text fields
//     const { title, description, price, currency, address, city, zipcode, deletedFiles } = req.body;
//     if (title) gig.title = title;
//     if (description) gig.description = description;
//     if (price) gig.price = price;
//     if (currency) gig.currency = currency;
//     if (address) gig.address = address;
//     if (city) gig.city = city;
//     if (zipcode) gig.zipcode = zipcode;

//     // ✅ Handle deleted files
//     if (deletedFiles) {
//       const toDelete = Array.isArray(deletedFiles) ? deletedFiles : [deletedFiles];
//       gig.files = gig.files.filter(f => !toDelete.includes(f.url));

//       // Optional: also remove from disk
//       const fs = require("fs");
//       toDelete.forEach(url => {
//         const file = gig.files.find(f => f.url === url);
//         if (file) {
//           fs.unlink(file.path, err => {
//             if (err) console.warn("File not found:", file.path);
//           });
//         }
//       });
//     }

//     // ✅ Handle new files
//     if (req.files && req.files.length > 0) {
//       const files = req.files.map(f => ({
//         originalName: f.originalname,
//         mimeType: f.mimetype,
//         size: f.size,
//         path: f.path,
//         url: `/uploads/${path.basename(f.path)}`
//       }));
//       gig.files.push(...files);
//     }

//     await gig.save();
//     return res.json({ success: true, gig });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: 'server error' });
//   }
// });

// new
// Update an existing gig by ID
router.put('/:id', authen, upload.array('files'), async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ error: 'not found' });

    if (gig.author.toString() !== req.user.id) {
      return res.status(403).json({ error: 'not authorized' });
    }

    // ✅ Compact destructuring with maxPickups included
    const { title, description, price, currency, address, city, zipcode, deletedFiles, maxPickups } = req.body;

    if (title) gig.title = title;
    if (description) gig.description = description;
    if (price !== undefined) gig.price = Number(price);        // safe numeric handling
    if (currency) gig.currency = currency;
    if (address) gig.address = address;
    if (city) gig.city = city;
    if (zipcode) gig.zipcode = zipcode;
    if (maxPickups !== undefined) gig.maxPickups = Number(maxPickups); // ✅ added

    // Handle deleted files
    if (deletedFiles) {
      const toDelete = Array.isArray(deletedFiles) ? deletedFiles : [deletedFiles];
      gig.files = gig.files.filter(f => !toDelete.includes(f.url));

      // Optional: also remove from disk
      const fs = require("fs");
      toDelete.forEach(url => {
        const file = gig.files.find(f => f.url === url);
        if (file) {
          fs.unlink(file.path, err => {
            if (err) console.warn("File not found:", file.path);
          });
        }
      });
    }

    // Handle new uploaded files
    if (req.files && req.files.length > 0) {
      const files = req.files.map(f => ({
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
        path: f.path,
        url: `/uploads/${path.basename(f.path)}`
      }));
      gig.files.push(...files);
    }

    await gig.save();
    return res.json({ success: true, gig });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

// new---

// new---
// POST /gigs/:id/pickup
router.post("/:id/pickup", authen, async (req, res) => {
  try {
    const gigId = req.params.id;
    const userId = req.user.id;

    const gig = await Gig.findById(gigId);
    if (!gig) return res.status(404).json({ error: "Gig not found" });

    // Count active pickups for this gig
    const activePickups = await GigPickup.countDocuments({ gig: gigId, status: "active" });
    if (activePickups >= gig.maxPickups) {
      return res.status(400).json({ error: "Pickup limit reached" });
    }

    // Prevent duplicate pickup by same user
    const existingPickup = await GigPickup.findOne({ gig: gigId, user: userId, status: "active" });
    if (existingPickup) {
      return res.status(400).json({ error: "You already picked up this gig" });
    }

    // Create new pickup record
    const pickup = new GigPickup({
      gig: gigId,
      user: userId,
      notes: req.body.notes || ""
    });
    await pickup.save();

    // Optionally update gig status
    gig.status = "picked-up";
    await gig.save();

    return res.json({ success: true, pickup });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// 📤 Get current user's pickup for a gig
// router.get("/:id/pickup", authen, async (req, res) => {
//   try {
//     const gigId = req.params.id;
//     const userId = req.user.id;

//     const pickup = await GigPickup.findOne({
//       gig: gigId,
//       user: userId,
//       status: "active"
//     })
//       .populate("gig", "title status")
//       .populate("user", "name email");

//     if (!pickup) {
//       return res.status(404).json({ error: "No active pickup found for this user" });
//     }

//     return res.json({ success: true, pickup });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: "Server error" });
//   }
// });

router.get("/:id/pickup", authen, async (req, res) => {
  try {
    const gigId = req.params.id;
    const userId = req.user.id;

    const pickup = await GigPickup.findOne({
      gig: gigId,
      user: userId,
      status: "active"
    })
      .populate("gig", "title status")
      .populate("user", "firstName lastName email profileImage");

    // return res.json({ success: true, pickup }); // pickup may be null
     return res.json({
      success: true,
      pickup: pickup || null
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// 📊 Count all active pickups for a gig
router.get("/:id/pickup/count", authen, async (req, res) => {
  try {
    const gigId = req.params.id;

    const activeCount = await GigPickup.countDocuments({
      gig: gigId,
      status: "active"
    });

    return res.json({ gigId, activeCount });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});


// 📤 Get all pickups for a gig
router.get("/:id/pickups", authen, async (req, res) => {
  try {
    const gigId = req.params.id;

    // Find all pickups for this gig
    const pickups = await GigPickup.find({ gig: gigId })
      .sort({ pickedAt: -1 });        // newest first

      //  return res.json({ success: true, pickups });
      // .populate("user", "firstName lastName email profileImage") // populate user info

      return res.json({ success: true, pickups: pickups || [] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// 
// 📤 Delete a pickup (cancel pickup)
router.delete("/:id/pickup", authen, async (req, res) => {
  try {
    const gigId = req.params.id;
    const userId = req.user.id;

    // Find active pickup for this user
    const pickup = await GigPickup.findOne({ gig: gigId, user: userId, status: "active" });
    if (!pickup) {
      return res.status(404).json({ error: "No active pickup found for this user" });
    }

    // Mark pickup as cancelled (or remove entirely)
    pickup.status = "cancelled";
    await pickup.save();

    // Optionally update gig status back to "open" if no active pickups remain
    const activePickups = await GigPickup.countDocuments({ gig: gigId, status: "active" });
    if (activePickups === 0) {
      const gig = await Gig.findById(gigId);
      if (gig) {
        gig.status = "open";
        await gig.save();
      }
    }

    return res.json({ success: true, pickup });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});


// new---

// 🗑 Delete gig (protected, only owner)
router.delete('/:id', authen, async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ error: 'not found' });

    // Check ownership safely
    if (!gig.author || gig.author.toString() !== req.user.id) {
      return res.status(403).json({ error: 'not authorized' });
    }

    // Optional: remove files from disk
    const fs = require("fs");
    gig.files.forEach(file => {
      fs.unlink(file.path, err => {
        if (err) console.warn("File not found:", file.path);
      });
    });

    await gig.deleteOne();
    return res.json({ success: true, message: 'gig deleted', id: gig._id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

// comment


// ✅ Create comment (protected)
router.post("/:id/comments", authen, async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ error: "Gig not found" });

    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const comment = new Comment({
      gig: gig._id,
      author: req.user.id,
      text: text.trim(),
    });

    await comment.save();
    return res.status(201).json({ success: true, comment });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// 📖 List comments for a gig (public)
router.get("/:id/comments", async (req, res) => {
  try {
    const comments = await Comment.find({ gig: req.params.id })
      .populate("author", "username email")
      .sort({ createdAt: -1 })
      .lean();

    return res.json(comments);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// ✏️ Update comment (protected, only owner)
router.put("/:gigId/comments/:commentId", authen, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ error: "Comment not found" });

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    if (req.body.text && req.body.text.trim()) {
      comment.text = req.body.text.trim();
    }

    await comment.save();
    return res.json({ success: true, comment });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// 🗑 Delete comment (protected, only owner)
router.delete("/:gigId/comments/:commentId", authen, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ error: "Comment not found" });

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await comment.deleteOne();
    return res.json({
      success: true,
      message: "Comment deleted",
      id: comment._id,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});
// 

module.exports = router;

 