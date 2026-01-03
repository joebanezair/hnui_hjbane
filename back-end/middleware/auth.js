// back-end/middleware/auth.js
const jwt = require("jsonwebtoken");
const User = require("../model/user"); // adjust path if needed

const authen = async (req, res, next) => {
  try {
    // Expect header: Authorization: Bearer <token>
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user; // attach authenticated user
    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

module.exports = authen;



// // back-end/middleware/auth.js
// const jwt = require("jsonwebtoken");
// const User = require("../model/user"); // ✅ make sure the path and filename are correct

// const authen = async (req, res, next) => {
//   try {
//     const token = req.header("Authorization")?.replace("Bearer ", "");
//     if (!token) {
//       return res.status(401).json({ error: "No token provided" });
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
//     const user = await User.findById(decoded.id).select("-password");

//     if (!user) {
//       return res.status(401).json({ error: "User not found" });
//     }

//     req.user = user; // attach authenticated user
//     next();
//   } catch (error) {
//     res.status(401).json({ error: "Invalid or expired token" });
//   }
// };

// module.exports = authen;
