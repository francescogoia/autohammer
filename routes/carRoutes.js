import express from 'express';
import { createCar } from '../controllers/carController.js';
import Car from '../models/Car.js';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import Stripe from 'stripe';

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
    console.log('Fetched cars with seller data:', JSON.stringify(cars, null, 2));
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cars', error: err.message });
  }
});
// Get all rejected cars
router.get('/rejected', async (req, res) => {
  try {
    const cars = await Car.find({ verificationStatus: 'rejected' });
    console.log('Fetched cars:', cars);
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

    // ✅ Get seller information
    const seller = await User.findById(car.userID);
    if (!seller) return res.status(404).json({ message: 'Seller not found' });

    console.log('Approving car for seller:', seller._id);
    console.log('Seller Stripe details:', {
      stripeAccountId: seller.stripeAccountId,
      stripeOnboardingComplete: seller.stripeOnboardingComplete
    });

    // ✅ Check if seller has completed Stripe onboarding
    if (!seller.stripeAccountId || !seller.stripeOnboardingComplete) {
      // Mark car as approved but create listing with pending_stripe status
      car.verificationStatus = 'verified';
      await car.save();

      // Create listing but with pending_stripe status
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
        status: 'pending_stripe', // ✅ Set to pending_stripe
        stripeVerified: false,
        approvalNotes: 'Car approved but seller must complete Stripe Connect setup before listing goes live'
      });
      await listing.save();

      return res.json({ 
        message: 'Car approved but requires Stripe setup',
        status: 'pending_stripe',
        requiresStripe: true,
        listing,
        sellerEmail: seller.email
      });
    }

    // ✅ Verify Stripe account is actually ready
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const account = await stripe.accounts.retrieve(seller.stripeAccountId);
      console.log('Stripe account details:', account);
      
      if (account.charges_enabled && account.details_submitted && account.payouts_enabled) {
        // ✅ Stripe is ready - create active listing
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
          status: 'active', // ✅ Ready to go live
          stripeVerified: true,
          approvalNotes: 'Car approved and listing is live'
        });
        await listing.save();

        console.log(`✅ Car ${req.params.carId} approved and listing activated`);

        res.json({ 
          message: 'Car approved and listing is live!',
          status: 'active',
          listing 
        });
      } else {
        // ✅ Stripe account exists but not fully ready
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
          status: 'pending_stripe',
          stripeVerified: false,
          approvalNotes: 'Car approved but Stripe account verification is incomplete'
        });
        await listing.save();

        console.log(`⚠️ Car ${req.params.carId} approved but Stripe not ready`);

        res.json({ 
          message: 'Car approved but Stripe verification incomplete',
          status: 'pending_stripe',
          requiresStripe: true,
          listing,
          stripeIssues: {
            charges_enabled: account.charges_enabled,
            details_submitted: account.details_submitted,
            payouts_enabled: account.payouts_enabled
          }
        });
      }
    } catch (stripeError) {
      console.error('❌ Stripe verification error:', stripeError);
      
      // If Stripe account ID is invalid, reset user's Stripe info
      if (stripeError.code === 'resource_missing') {
        await User.findByIdAndUpdate(seller._id, {
          stripeAccountId: null,
          stripeOnboardingComplete: false
        });
      }

      // Still create listing but mark as needs Stripe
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
        status: 'pending_stripe',
        stripeVerified: false,
        approvalNotes: 'Car approved but Stripe account verification failed. Please reconnect Stripe.'
      });
      await listing.save();

      res.status(400).json({ 
        message: 'Car approved but Stripe verification failed',
        status: 'pending_stripe',
        requiresStripe: true,
        error: stripeError.message,
        listing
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
    const car = await Car.findById(req.params.carId);
    if (!car) return res.status(404).json({ message: 'Car not found' });

    car.verificationStatus = 'rejected';
    await car.save();
    res.json({ message: 'Car disapproved', car });
  } catch (err) {
    res.status(500).json({ message: 'Failed to disapprove car', error: err.message });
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


export default router;
