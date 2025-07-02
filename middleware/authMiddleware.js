import jwt from 'jsonwebtoken';

export const checkAuthentication = (req, res, next) => {
  const authHeader = req.headers.authorization; //Bearer <token>
  const token = authHeader && authHeader.split(' ')[1]; //check if token is present and split it to get the actual token

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token is invalid or expired' });
    }

    req.user = decoded; // decoded { id, email }
    next();
  });
};