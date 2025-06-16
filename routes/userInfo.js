import express from 'express';
import { checkAuthentication } from '../middleware/authMiddleware.js';
import User from '../models/User.js'; // Assuming you have a User model

const router = express.Router();

router.get('/me', checkAuthentication, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Access granted', user }); 
  } catch (error) {
    console.error('Error fetching user info:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message }); 
  }
});

export default router;