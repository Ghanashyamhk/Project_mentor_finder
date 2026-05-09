const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

const {
  getMyNotifications,
  getUnreadCount,
  markAllRead
} = require("../controllers/notificationCtrl");

router.get("/", protect, getMyNotifications);


module.exports = router;
