const Notification = require("../models/Notification");

/* ================= CREATE ================= */
exports.createNotification = async (userId, message) => {
  await Notification.create({
    user: userId,
    message
  });
};

/* ================= GET ALL ================= */
exports.getMyNotifications = async (req, res) => {
  const notes = await Notification.find({ user: req.user.id })
    .sort({ createdAt: -1 });

  res.json(notes);
};

