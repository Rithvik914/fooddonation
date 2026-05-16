const { isAdminEmail } = require('../utils/admin');

module.exports = (roles = []) => {
  if (typeof roles === 'string') roles = [roles];
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    const effectiveRole = req.user.authProvider === 'google'
      ? (req.user.role === 'volunteer' ? 'volunteer' : 'donor')
      : (isAdminEmail(req.user.email) ? 'admin' : req.user.role);
    if (!roles.length || roles.includes(effectiveRole)) {
      return next();
    }
    return res.status(403).json({ message: 'Forbidden: insufficient role' });
  };
};
