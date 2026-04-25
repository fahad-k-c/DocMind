const rateLimit = require('express-rate-limit');

/**
 * Global API Rate Limiter
 * 100 requests per 15 minutes per IP
 */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again after 15 minutes',
    code: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Auth Rate Limiter
 * 10 requests per 15 minutes per IP (for Login/Signup)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again after 15 minutes',
    code: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * PDF Upload Rate Limiter
 * 20 uploads per hour per User
 */
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.user?.sub || req.user?.id || req.ip,
  message: {
    success: false,
    error: 'Upload limit reached (20 PDFs per hour). Please try again later.',
    code: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Chat Rate Limiter
 * 60 questions per minute per User
 */
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  keyGenerator: (req) => req.user?.sub || req.user?.id || req.ip,
  message: {
    success: false,
    error: 'Chat rate limit reached. Please slow down.',
    code: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  globalLimiter,
  authLimiter,
  uploadLimiter,
  chatLimiter
};
