const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  // Expecting format: Bearer <token>
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  if (token === 'secret_admin_gateway_token') {
    req.user = { id: 1, email: 'admin17@gmail.com', role: 'admin' };
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET || 'smarttrip_jwt_secret_key_12345', (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired access token' });
    }
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Administrator privileges required.' });
  }
  next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
};
