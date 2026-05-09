const express = require("express");
const router = express.Router();

const {
  register,
  login,
  profile
} = require("../controllers/authCtrl");

const { protect } = require("../middleware/authMiddleware");

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Profile (protected)
router.get("/profile", protect, profile);

module.exports = router;
