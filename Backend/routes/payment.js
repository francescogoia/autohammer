import express from 'express';
import Stripe from 'stripe';
import Listing from '../models/Listing.js';

import { checkAuthentication } from '../middleware/authMiddleware.js'; //that i get the current userId 
const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);


//Here we need to access the from the bidding
router.post('/create-payment-intent', async (req, res) => {
  const { amount, currency, listingId, buyerId  } = req.body;
  console.log('Incoming payment intent request:', req.body); 

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount, // Amount in cents
      currency,
      capture_method: 'manual', //only reserve the amount
      automatic_payment_methods: { enabled: true },
    });

    //Write into the listing
    const updated = await Listing.findByIdAndUpdate(listingId, {
    payment: {
    paymentIntentId: paymentIntent.id,
    amount,
    buyer: buyerId,
    status: 'authorized',
    buyerConfirmed: false, //deal not accepted yet
    sellerConfirmed: false, //TODO: remove
  },
});

    if (!updated) {
  console.error('Listing not found or not updated:', listingId);
  return res.status(404).json({ error: 'Listing not found' });
}

    res.send({ clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id, // Return the payment intent ID for future reference
     });
  } catch (err) {
    console.error('Stripe or DB error:', err);
    res.status(500).json({ error: err.message });
  }
});


// Confirm the deal: Buyer or Seller confirms
router.post('/confirm-deal',checkAuthentication, async (req, res) => {
  const { listingId } = req.body; //UserId can be buyer or seller - V2 userID not from the frontend 
  const userId = req.user.id || req.user._id; // Get the userId from the authenticated user _id or id
  
  try {
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    // Check whether the user is the buyer or the seller
    if (userId === String(listing.payment.buyer)) { 
      listing.payment.buyerConfirmed = true;
    } else if (userId === String(listing.seller)) {
      listing.payment.sellerConfirmed = true;
    } else {
      return res.status(403).json({ error: 'You are not allowed to confirm this deal.' });
    }

    // If both confirmed → capture payment AND set status to sold
    if (
      listing.payment.buyerConfirmed &&
      listing.payment.sellerConfirmed &&
      listing.payment.status === 'authorized'
    ) {
      const captured = await stripe.paymentIntents.capture(listing.payment.paymentIntentId);
      listing.payment.status = 'captured';
      listing.payment.confirmedAt = new Date();
      
      // Listing status to 'sold'
      listing.status = 'sold';
      
      console.log('Payment captured and listing marked as sold:', captured.id);
    }

    await listing.save();
    res.send({
      message: 'Confirmation saved',
      paymentStatus: listing.payment.status,
      listingStatus: listing.status, // Return listing status
    });
  } catch (err) {
    console.error('Deal confirmation error:', err);
    res.status(500).json({ error: err.message });
  }
});

// In Backend/routes/payment.js - Add seller-confirm endpoint
router.post('/seller-confirm', checkAuthentication, async (req, res) => {
  const { listingId } = req.body;
  const userId = req.user.id || req.user._id;
  
  try {
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    // Check if user is the seller
    if (userId !== String(listing.seller)) {
      return res.status(403).json({ error: 'Only the seller can confirm delivery' });
    }

    // Check if payment was made by buyer
    if (!listing.payment?.buyerConfirmed) {
      return res.status(400).json({ error: 'Buyer has not confirmed payment yet' });
    }

    // Update seller confirmation
    listing.payment.sellerConfirmed = true;
    listing.payment.confirmedAt = new Date();
    
    // Update listing status to 'sold'
    listing.status = 'sold';

    // If payment was only authorized, capture it now
    if (listing.payment.status === 'authorized') {
      const captured = await stripe.paymentIntents.capture(listing.payment.paymentIntentId);
      listing.payment.status = 'captured';
      console.log('Payment captured on seller confirmation:', captured.id);
    }

    await listing.save();
    
    res.json({ 
      message: 'Delivery confirmed successfully. Transaction completed!',
      listing: {
        status: listing.status,
        payment: listing.payment
      }
    });
  } catch (err) {
    console.error('Seller confirmation error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;


