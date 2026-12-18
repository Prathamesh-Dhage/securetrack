/**
 * Role-based authorization middleware.
 * Example: authorize('Admin') or authorize('Admin', 'Security Analyst')
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied: requires ${allowedRoles.join(' or ')} role.`,
      });
    }

    return next();
  };
}

module.exports = { authorize };
