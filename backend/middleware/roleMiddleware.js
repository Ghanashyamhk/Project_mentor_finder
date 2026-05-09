// mentor only
exports.mentorOnly = (req, res, next) => {
  if (req.user.role !== "mentor") {
    return res.status(403).json({
      message: "Access denied. Mentor only."
    });
  }
  next();
};

// student only
exports.studentOnly = (req, res, next) => {
  if (req.user.role !== "student") {
    return res.status(403).json({
      message: "Access denied. Student only."
    });
  }
  next();
};
