const { verifyToken } = require('../utils/jwt.utils');
const { query } = require('../config/db');

const verifyTokenMiddleware = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    const result = await query('SELECT is_active FROM users WHERE id = $1', [decoded.id]);
    if (!result.rows[0] || !result.rows[0].is_active) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient role' });
    }
    next();
  };
};

module.exports = { verifyToken: verifyTokenMiddleware, requireRole };
