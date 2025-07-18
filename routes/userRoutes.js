import express from 'express';
import User from '../models/User.js';

const router = express.Router();


router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('stripeAccountId stripeOnboardingComplete username email');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post('/:id/stripe-complete', async (req, res) => {
  try {
    const userId = req.params.id;
    
    // ✅ Set stripeOnboardingComplete to true
    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      { stripeOnboardingComplete: true },
      { new: true }
    );
    
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    console.log(`✅ Marked Stripe onboarding complete for user ${userId}`);
    
    res.json({ 
      message: 'Stripe onboarding marked as complete',
      user: {
        _id: updatedUser._id,
        stripeAccountId: updatedUser.stripeAccountId,
        stripeOnboardingComplete: updatedUser.stripeOnboardingComplete
      }
    });
  } catch (error) {
    console.error('Error updating Stripe status:', error);
    res.status(500).json({ error: 'Failed to update Stripe status' });
  }
});

export default router;
