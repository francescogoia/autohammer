import express from 'express';
import Stripe from 'stripe';
import Listing from '../models/Listing.js';

import { checkAuthentication } from '../middleware/authMiddleware.js'; //that i get the current userId 
const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);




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


export default router;


