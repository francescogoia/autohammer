import express from 'express';
import { createCar } from '../controllers/carController.js';
import Car from '../models/Car.js';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import Stripe from 'stripe';
import mongoose from 'mongoose';
import { checkAuthentication } from '../middleware/authMiddleware.js';


const router = express.Router();
router.post('/', createCar);

// Get all pending cars
router.get('/pending', async (req, res) => {
  try {
    const cars = await Car.find({ verificationStatus: 'pending' }).populate({
      path: 'userID',
      select: 'username email stripeAccountId stripeOnboardingComplete',
      model: User
    });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cars', error: err.message });
  }
});
// Get all rejected cars
router.get('/rejected', async (req, res) => {
  try {
    const cars = await Car.find({ verificationStatus: 'rejected' });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cars', error: err.message });
  }
});

// Approve a car: create a listing and remove the car with Stripe verification
router.post('/:carId/approve', async (req, res) => {
  try {
    const car = await Car.findById(req.params.carId);
    if (!car) return res.status(404).json({ message: 'Car not found' });

    // Get seller information
    const seller = await User.findById(car.userID);
    if (!seller) return res.status(404).json({ message: 'Seller not found' });

    console.log('Approving car for seller:', seller._id);
    console.log('Seller Stripe details:', {
      stripeAccountId: seller.stripeAccountId,
      stripeOnboardingComplete: seller.stripeOnboardingComplete
    });

    // Check if seller has completed Stripe onboarding
    if (!seller.stripeAccountId || !seller.stripeOnboardingComplete) {
      return res.status(400).json({ 
        message: 'Cannot approve listing: Seller must complete Stripe Connect setup first',
        requiresStripe: true,
        sellerEmail: seller.email,
        error: 'STRIPE_REQUIRED'
      });
    }

    // Verify Stripe account is actually ready
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const account = await stripe.accounts.retrieve(seller.stripeAccountId);
      console.log('Stripe account details:', account);
      
      if (!account.charges_enabled || !account.details_submitted || !account.payouts_enabled) {
        return res.status(400).json({ 
          message: 'Cannot approve listing: Seller\'s Stripe account verification is incomplete',
          requiresStripe: true,
          stripeIssues: {
            charges_enabled: account.charges_enabled,
            details_submitted: account.details_submitted,
            payouts_enabled: account.payouts_enabled
          },
          error: 'STRIPE_NOT_READY'
        });
      }

      // Stripe is ready - create active listing
        car.verificationStatus = 'verified';
        await car.save();

        const now = new Date();
        let endDate;
        if (!car.endDate || new Date(car.endDate) < now) {
          endDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        } else {
          endDate = new Date(car.endDate);
        }

        const listing = new Listing({
          car: car._id,
          location: car.location,
          startDate: now,
          endDate: endDate,
          starting_bid: car.thresholdPrice,
          seller: car.userID,
          status: 'active',
        });
        await listing.save();

        console.log(`Car ${req.params.carId} approved and listing activated`);

        res.json({ 
          message: 'Car approved and listing is live!',
          status: 'active',
          listing 
        });
      } catch (stripeError) {
        console.error('Stripe verification error:', stripeError);
      
        // If Stripe account ID is invalid, reset user's Stripe info
      if (stripeError.code === 'resource_missing') {
        await User.findByIdAndUpdate(seller._id, {
          stripeAccountId: null,
          stripeOnboardingComplete: false
        });
      }

      return res.status(400).json({ 
        message: 'Cannot approve listing: Stripe account verification failed',
        error: 'STRIPE_VERIFICATION_FAILED',
        stripeError: stripeError.message,
        requiresStripe: true
      });
    }
      
    } catch (err) {
      console.error('Error approving car:', err);
    res.status(500).json({ message: 'Failed to approve car', error: err.message });
  }
});

// Disapprove a car: set verificationStatus to 'rejected'
router.post('/:carId/disapprove', async (req, res) => {
  try {
    const { carId } = req.params; // Extract carId from params
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({ message: 'Invalid car ID format' });
    }
    console.log('Disapproving car:', carId);

    const car = await Car.findById(carId);

    if (!car) {
      console.log('Car not found:', carId);
      return res.status(404).json({ message: 'Car not found' });
    }

    car.verificationStatus = 'rejected';
    await car.save();

    res.json({ 
      message: 'Car disapproved successfully', 
      car: {
        _id: car._id,
        verificationStatus: car.verificationStatus
      }
    });
  } catch (err) {
    console.error('Error disapproving car:', err);
    res.status(500).json({ 
      message: 'Failed to disapprove car', 
      error: err.message 
    });
  }
});

// Get car details by ID with seller info
router.get('/:carId', async (req, res) => {
  try {
    const car = await Car.findById(req.params.carId).populate({
      path: 'userID',
      select: 'username email stripeAccountId stripeOnboardingComplete',
      model: 'User'
    });
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch car', error: err.message });
  }
});


// Get pending cars for a specific user
router.get('/user/:userId/pending', checkAuthentication, async (req, res) => {
  try {
    const requestedUserId = req.params.userId;
    const requestingUserId = req.user.id || req.user._id;
    
    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(requestedUserId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    
    // Authorization: Users can only access their own pending cars (unless admin)
    const isAdmin = req.user.isAdmin || false;
    if (requestedUserId !== requestingUserId.toString() && !isAdmin) {
      return res.status(403).json({ message: 'Access denied: You can only view your own pending cars' });
    }
    
    const cars = await Car.find({ 
      userID: requestedUserId,
      verificationStatus: 'pending' 
    }).populate({
      path: 'userID',
      select: 'username email stripeAccountId stripeOnboardingComplete',
      model: 'User'
    }).sort({ createdAt: -1 }); // Sort by newest first
    
    res.json({
      count: cars.length,
      cars: cars
    });
  } catch (err) {
    console.error('Error fetching user pending cars:', err);
    res.status(500).json({ 
      message: 'Failed to fetch pending cars', 
      error: err.message 
    });
  }
});



export default router;
