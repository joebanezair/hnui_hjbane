// config/multer.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto"); // added 4-hashing

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// const storage = multer.diskStorage({
//   // destination: (req, file, cb) => cb(null, uploadDir),
//   destination: path.join(__dirname, "../uploads"),
//   filename: (req, file, cb) => {
//     // const safe = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
//     const safe = Data.now() + '-' + file.originalname;
//     cb(null, safe);
//   }
// });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads")); // ensure uploads folder exists
  },
  filename: (req, file, cb) => {
    const hash = crypto.randomBytes(16).toString("hex");
    const ext = path.extname(file.originalname);
    cb(null, `${hash}${ext}`);
  },
});

// File filter function
// - Block dangerous extensions (executables, installers, scripts)
// - Allow all other file types
const fileFilter = (req, file, cb) => {
  const blocked = [
    ".exe", ".msi", ".bat", ".cmd", ".sh", ".apk", ".deb", ".rpm", ".pkg",
  ];
  const ext = path.extname(file.originalname).toLowerCase();

  if (blocked.includes(ext)) {
    cb(new Error("Executable or installable files are not allowed!"), false);
  } else {
    cb(null, true);
  }
};

// Multer configuration
// - storage: use custom disk storage defined above
// - fileFilter: apply security filter
// - limits: restrict max file size to 50MB per file
const multerUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// Export Multer instance
// Use upload.array("files", 10) in routes to accept up to 10 files
module.exports = multerUpload;
