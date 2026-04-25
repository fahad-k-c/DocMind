const jwt = require('jsonwebtoken');

/**
 * JWT verification middleware
 * Reads Bearer token from Authorization header and verifies with JWT_SECRET
 */
const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authorization denied. No token provided.',
        code: 401
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Authorization denied. Token is missing.',
        code: 401
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request
    req.user = decoded;
    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    
    let message = 'Token is invalid or expired';
    if (error.name === 'TokenExpiredError') {
      message = 'Token has expired';
    }

    return res.status(401).json({
      success: false,
      error: message,
      code: 401
    });
  }
};

module.exports = auth;
