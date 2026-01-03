const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../model/user');
const router = express.Router();
const authen = require('../middleware/auth');
const path = require('path');
const fs = require("fs");   

// Google Import
const passport = require("passport");
const querystring = require("querystring");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

const upload = require("../config/multer");
 
// routes/auth.jsx
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.API_BASE_URL}/api/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Derive first/last from displayName
        let firstName = "";
        let lastName = "";
        if (profile.displayName) {
          const parts = profile.displayName.split(" ");
          firstName = parts[0] || "";
          lastName = parts.slice(1).join(" ") || "";
        }

        const email = profile.emails?.[0]?.value;
        // Find by email (since your schema doesn’t have googleId)
        let user = await User.findOne({ email });

        if (!user) {
          // Create a user compatible with your schema
          user = await User.create({
            firstName,
            lastName,
            email,
            // Generate a placeholder password to satisfy required field;
            // it will be hashed by your pre-save hook.
            password: `${profile.id}:${Date.now()}`,
            resetToken: { token: null, used: false, expiresAt: null },
          });
        }

        return done(null, {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        });
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Return JSON with Google OAuth URL
router.get("/google", (req, res) => {
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?${querystring.stringify({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${process.env.API_BASE_URL}/api/auth/google/callback`,
    response_type: "code",
    scope: "profile email",
  })}`;
  res.json({ redirectUrl: googleAuthUrl });
});

// Callback → issue JWT
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    const u = req.user;

    const token = jwt.sign(
      {
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        // Password not included in JWT for security; resets kept null by default
        resetToken: { token: null, used: false, expiresAt: null },
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
  }
);
// Google OAuth configuration

router.post('/register', async (req, res) => {
  const { email, password, firstName, lastName, terms } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already registered' });

    const user = new User({ email, password, firstName, lastName, terms });
    await user.save();

    const token = jwt.sign({ id: user._id },
      process.env.JWT_SECRET, { expiresIn: '1hr' });

    res.status(201).json({ token });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1hr' });
    res.json({ token });
  } catch {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/profile', authen, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}, "");
    // _id firstName lastName username
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// --- Update Profile ---
router.put("/edit", authen, async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // 1. Load the user document (required for password hashing)
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // 2. Update fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;

    // 3. Update password (this triggers pre-save hashing)
    if (password) user.password = password;

    // 4. Save user (runs pre-save middleware)
    await user.save();

    // 5. Remove password from response
    const safeUser = user.toObject();
    delete safeUser.password;

    res.json(safeUser);

  } catch (err) {
    res.status(500).json({
      error: "Cannot update profile",
      details: err.message,
    });
  }
});


// counting users
router.get('/count', async (req, res) => {
  try {
    const count = await User.countDocuments();
    res.json({ totalUsers: count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to count users' });
  }
});


// edit profile
router.put("/avatar", authen, upload.single("profileImage"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: `/uploads/${req.file.filename}` },
      { new: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ error: "User not found" });

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: "Cannot update avatar", details: err.message });
  }
});
 
router.delete("/avatar", authen, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: "User not found" });

    console.log("Stored profileImage:", user.profileImage);

    if (user.profileImage) {
      // Extract only the filename (e.g., "abc123.png")
      const fileName = path.basename(user.profileImage);

      // Build correct path: back-end/uploads/img/<filename>
      const filePath = path.join(__dirname, "..", "uploads", fileName);

      console.log("Resolved delete path:", filePath);

      fs.unlink(filePath, (err) => {
        if (err) console.warn("File not found or already deleted:", filePath);
      });
    }

    user.profileImage = "";
    await user.save();

    res.json({ message: "Avatar deleted successfully", user });
  } catch (err) {
    res.status(500).json({
      error: "Cannot delete avatar",
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

// comment me
router.get("/me", authen, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("_id firstName lastName email username profileImage");

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// comment me

// edit profile

module.exports = router;

