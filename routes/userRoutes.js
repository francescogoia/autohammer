import express from 'express';
import User from '../models/User.js';
import { checkAuthentication } from '../middleware/authMiddleware.js';

const router = express.Router();


router.get('/users/:id', checkAuthentication, async (req, res) => {
  try {
    const requestedUserId = req.params.id;
    const requestingUserId = req.user.id || req.user._id;

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(requestedUserId)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    // Authorization: Users can only access their own data (unless admin)
    const isAdmin = req.user.isAdmin || false;
    if (requestedUserId !== requestingUserId.toString() && !isAdmin) {
      return res.status(403).json({ error: 'Access denied: You can only access your own profile' });
    }

    const user = await User.findById(requestedUserId).select('stripeAccountId stripeOnboardingComplete username email isAdmin');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: err.message });
  }
});


router.post('/:id/stripe-complete', checkAuthentication, async (req, res) => {
  try {
    const userId = req.params.id;
    const requestingUserId = req.user.id || req.user._id;
    
    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    
    // Authorization: Users can only update their own Stripe status
    if (userId !== requestingUserId.toString()) {
      return res.status(403).json({ error: 'Access denied: You can only update your own Stripe status' });
    }
    
    // Check if user exists first
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    
    // Set stripeOnboardingComplete to true
    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      { stripeOnboardingComplete: true },
      { new: true }
    );
    
    console.log(`Marked Stripe onboarding complete for user ${userId}`);
    
    res.json({ 
      message: 'Stripe onboarding marked as complete',
      user: {
        _id: updatedUser._id,
        stripeAccountId: updatedUser.stripeAccountId,
        stripeOnboardingComplete: updatedUser.stripeOnboardingComplete,
        username: updatedUser.username
      }
    });
  } catch (error) {
    console.error('Error updating Stripe status:', error);
    res.status(500).json({ error: 'Failed to update Stripe status' });
  }
});

export default router;
