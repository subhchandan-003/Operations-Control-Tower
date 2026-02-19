const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Role ${req.user.role} is not authorized to access this resource` 
      });
    }
    next();
  };
};

const hubAccess = (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'ops_lead') {
    return next();
  }
  
  const hubId = req.params.hubId || req.query.hubId || req.body.hubId;
  if (hubId && req.user.hubAccess.length > 0) {
    const hasAccess = req.user.hubAccess.some(h => h.toString() === hubId);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'No access to this hub' });
    }
  }
  next();
};

module.exports = { auth, authorize, hubAccess };
