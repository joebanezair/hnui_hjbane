const express = require('express');
require('dotenv').config();
const app = express();
const cors = require('cors');
const path = require('path');
const passport = require("passport");
const connectionToDatabase = require('./back-end/config/mongoose');

// Routes
const authRoutes = require('./back-end/routes/auth');
const gigRoutes = require('./back-end/routes/gig');
const saveGigRoutes = require('./back-end/routes/gig-save');
const reactionRoutes = require('./back-end/routes/reaction');
const chatRoutes = require('./back-end/chat/routes/chatroutes');

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
app.use(passport.initialize());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
const UPLOAD_DIR = path.join(__dirname, "back-end", "uploads");
app.use('/uploads', express.static(UPLOAD_DIR));
// Serve uploads statically

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/savegig', saveGigRoutes);
app.use('/api/react', reactionRoutes);
app.use('/api/chat', chatRoutes);

// Healthcheck
app.get('/health', (req, res) => res.send('ok'));

// Connect DB and start server
connectionToDatabase();
app.listen(process.env.PORT || 5000, () => {
  console.log('Listening to port :', process.env.PORT || 5000);
}); 