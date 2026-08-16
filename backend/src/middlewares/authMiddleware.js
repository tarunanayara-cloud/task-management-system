import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  // 1. Get the token from the Authorization header (e.g., "Bearer eyJhbG...")
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. No token provided.' 
    });
  }

  // 2. Extract just the token part
  const token = authHeader.split(' ')[1];

  try {
    // 3. Verify the token using your secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Attach the decoded user payload ({ id, email, role }) to the request
    req.user = decoded;
    
    // 5. Move to the next function (the controller)
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired token.' 
    });
  }
};

// Optional: A second middleware just for Admin routes
export const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ 
      success: false, 
      message: 'Access denied. Admin privileges required.' 
    });
  }
};