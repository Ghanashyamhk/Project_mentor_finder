const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  let token;

  // Check for token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from "Bearer <token>"
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach decoded user to request
      req.user = decoded;

      return next();
    } catch (error) {
      return res.status(401).json({
        message: "Token is invalid or expired"
      });
    }
  }

  // No token found
  return res.status(401).json({
    message: "No token provided, authorization denied"
  });
};

module.exports = { protect };
