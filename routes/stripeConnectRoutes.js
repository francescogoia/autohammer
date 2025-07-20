import express from 'express';
import Stripe from 'stripe';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import { checkAuthentication } from '../middleware/authMiddleware.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create Connect account for seller
router.post('/create-connect-account', async (req, res) => {
  try {
    const { sellerId, email, refreshUrl, returnUrl } = req.body;
    
    // Create Express account
    const account = await stripe.accounts.create({
      type: 'express',
      email: email,
      metadata: {
        sellerId: sellerId
      }
    });
    console.log('Created Stripe Account: ', account.id);

    // Create account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: refreshUrl,
      return_url: returnUrl,
      type: 'account_onboarding',
    });
    console.log('Created account link:', accountLink.url);


    // Save Stripe account ID to seller's profile
    await User.findByIdAndUpdate(sellerId, {
      stripeAccountId: account.id
    });
    console.log('Updated user with Stripe account ID');


    res.json({
      accountId: account.id,
      onboardingUrl: accountLink.url
    });
  } catch (err) {
    console.error('Stripe Connect error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Check account status
router.get('/account-status/:accountId', checkAuthentication, async (req, res) => {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const account = await stripe.accounts.retrieve(req.params.accountId);
    
    // If account is ready, mark onboarding as complete
    if (account.charges_enabled && account.details_submitted && account.payouts_enabled) {
      await User.findByIdAndUpdate(req.user.id, {
        stripeOnboardingComplete: true
      });
      console.log(`Marked Stripe onboarding complete for user ${req.user.id}`);
    }
    
    res.json({
      chargesEnabled: account.charges_enabled,
      detailsSubmitted: account.details_submitted,
      payoutsEnabled: account.payouts_enabled,
      onboardingComplete: account.charges_enabled && account.details_submitted && account.payouts_enabled
    });
  } catch (error) {
    console.error('Error checking account status:', error);
    res.status(500).json({ error: 'Failed to check account status' });
  }
});

// Create payment intent with transfer
router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency, listingId, buyerId } = req.body;
    
    // Get listing and seller info
    const listing = await Listing.findById(listingId).populate('seller');
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    
    if (!listing.seller.stripeAccountId) {
      return res.status(400).json({ error: 'Seller not connected to Stripe' });
    }
    // Verify seller's Stripe account is ready
    const account = await stripe.accounts.retrieve(listing.seller.stripeAccountId);
    if (!account.charges_enabled || !account.details_submitted) {
      return res.status(400).json({ error: 'Seller Stripe account not ready for payments' });
    }

    // Calculate platform fee (e.g., 5%)
    const platformFee = Math.round(amount * 0.05);
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: currency,
      payment_method_types: ['card'],
      application_fee_amount: platformFee,
      transfer_data: {
        destination: listing.seller.stripeAccountId, // Transfer to seller's account
      },
      metadata: {
        listingId: listingId,
        buyerId: buyerId,
        sellerId: listing.seller._id.toString()
      }
    });
    console.log('Created payment intent:', paymentIntent.id);

    // Update listing with payment info
    await Listing.findByIdAndUpdate(listingId, {
      'payment.paymentIntentId': paymentIntent.id,
      'payment.amount': amount,
      'payment.buyer': buyerId,
      'payment.status': 'authorized',
      'payment.buyerConfirmed': false,
      'payment.sellerConfirmed': false,
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (err) {
    console.error('Payment intent error:', err);
    res.status(500).json({ error: err.message });
  }
});



// Complete onboarding
router.post('/complete-onboarding', async (req, res) => {
  try {
    const { sellerId, accountId } = req.body;
    
    // Check if account is fully set up
    const account = await stripe.accounts.retrieve(accountId);
    
    if (account.charges_enabled && account.details_submitted) {
      // Update user as onboarding complete
      await User.findByIdAndUpdate(sellerId, {
        stripeAccountId: accountId,
        stripeOnboardingComplete: true
      });
      
      res.json({ success: true, message: 'Onboarding completed' });
    } else {
      res.json({ success: false, message: 'Onboarding not yet complete' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;