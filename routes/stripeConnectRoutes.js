import express from 'express';
import Stripe from 'stripe';
import User from '../models/User.js';
import Listing from '../models/Listing.js';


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
router.get('/account-status/:accountId', async (req, res) => {
  try {
    const account = await stripe.accounts.retrieve(req.params.accountId);
    res.json({
      chargesEnabled: account.charges_enabled,
      detailsSubmitted: account.details_submitted,
      payoutsEnabled: account.payouts_enabled
    });
  } catch (err) {
    console.error('Account status error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Create payment intent with transfer
router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency, listingId, buyerId } = req.body;
    
    // Get listing and seller info
    const listing = await Listing.findById(listingId).populate('seller');
    if (!listing || !listing.seller.stripeAccountId) {
      return res.status(400).json({ error: 'Seller not connected to Stripe' });
    }

    // Calculate platform fee (e.g., 5%)
    const platformFee = Math.round(amount * 0.05);
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: currency,
      payment_method_types: ['card'],
      application_fee_amount: platformFee,
      transfer_data: {
        destination: listing.seller.stripeAccountId,
      },
      metadata: {
        listingId: listingId,
        buyerId: buyerId,
        sellerId: listing.seller._id.toString()
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret
    });
  } catch (err) {
    console.error('Payment intent error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Check account status
router.get('/account-status/:accountId', async (req, res) => {
  try {
    const account = await stripe.accounts.retrieve(req.params.accountId);
    res.json({
      chargesEnabled: account.charges_enabled,
      detailsSubmitted: account.details_submitted,
      payoutsEnabled: account.payouts_enabled
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;