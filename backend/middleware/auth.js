// middleware/auth.js
// This file PROTECTS routes — only logged-in admins can access them
// How it works: Admin logs in → gets a TOKEN → sends token with every request
// This middleware checks that token is valid before allowing access

const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  try {
    // Token comes in the request header like:
    // Authorization: Bearer eyJhbGciOi...
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please login first.'
      });
    }

    // Extract the token part (after "Bearer ")
    const token = authHeader.split(' ')[1];

    // Verify the token using our secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to the request so routes can use it
    req.user = decoded;

    next(); // Continue to the actual route
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Token is invalid or expired. Please login again.'
    });
  }
};

// Only superadmin can access certain routes
const superAdminOnly = (req, res, next) => {
  if (req.user.role !== 'superadmin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Superadmin only...'
    });
  }
  next();
};

module.exports = { protect, superAdminOnly };