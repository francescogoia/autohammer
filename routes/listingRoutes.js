import express from 'express';
import Listing from '../models/Listing.js';

//AN
import {checkAuthentication} from '../middleware/authMiddleware.js';

const router = express.Router();
import {
    getAllListings,
    getListingCards,
    getNearbyListingCards,
    getFeaturedListing,
    searchListings
} from "../controllers/listingController.js";

// GET /api/listings - Get all listings (full data)
router.get('/', getAllListings);

// GET /api/listings/cards - Get listing cards with filtering support
router.get('/cards', getListingCards);

// GET /api/listings/cards/nearby - Get listing cards sorted by geographic distance
router.get('/cards/nearby', getNearbyListingCards);

// GET /api/listings/featured - Get featured listing
router.get('/featured', getFeaturedListing);

// GET /api/listings/search - Search listings with fuzzy text search
router.get('/search', searchListings);

// POST /api/listings - Create a new listing
router.post('/', async (req, res) => {
    try {
        const newListing = new Listing(req.body);
        await newListing.save();
        res.status(201).json(newListing);
    } catch (error) {
        console.error('Error creating listing:', error);
        res.status(500).json({message: 'Failed to create listing'});
    }
});

//AN 
// GET /api/listings/history - Get all listings + checkAuthentication

router.get('/history', checkAuthentication, async (req, res) => {
    // console.log(' /history route hit');          // log route hit
    // console.log('Authenticated user:', req.user); // check decoded token
    try {
        const userId = req.user.id; // Extracted from the JWT token

        const listings = await Listing.find({seller: userId})
            .populate('car')
            .sort({endDate: -1}); //descending

        res.status(200).json(listings);
    } catch (error) {
        console.error('Error fetching listing history:', error);
        res.status(500).json({message: 'Failed to fetch listing history'});
    }
});


// GET /api/listings/active
router.get('/active', checkAuthentication, async (req, res) => {
    console.log(' /auctionhistory route hit');          // log route hit
    console.log('Authenticated user:', req.user); // check decoded token
    try {
        const userId = req.user.id; // Extracted from the JWT token

        const listings = await Listing.find({"bid_history.bidder": userId}) //bid_history 
            .populate('car')
            .sort({endDate: 1}); //nearest on top


        res.status(200).json(listings);
    } catch (error) {
        console.error('Error fetching listing history:', error);
        res.status(500).json({message: 'Failed to fetch listing history'});
    }
});

//delete draft listing
router.delete('/:id', checkAuthentication, async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        // Only allow deleting draft listings
        if (listing.status !== 'draft') {
            return res.status(400).json({ error: 'Only draft listings can be deleted' });
        }

        // Ensure the logged-in user is the listing owner
        if (listing.seller.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to delete this listing' });
        }

        await listing.deleteOne();
        res.status(200).json({ message: 'Listing deleted successfully' });
    } catch (error) {
        console.error('Error deleting listing:', error);
        res.status(500).json({ error: 'Failed to delete listing' });
    }
});


// GET /api/listings/:id - Get a listing by ID
router.get('/:id', async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id)
            .populate('car')
            .populate('seller', 'username email stripeAccountId stripeOnboardingComplete') // Populate seller with username and email
            .populate('qa.question_user_ID', 'username'); // Populate question user ID with username

        if (!listing) {
            return res.status(404).json({message: 'Listing not found'});
        }
        res.status(200).json(listing);
    } catch (error) {
        console.error('Error fetching listing:', error);
        res.status(500).json({message: 'Failed to fetch listing'});
    }
});

// PUT /api/listings/:id - Update a listing by ID
router.put('/:id', async (req, res) => {
    try {
        const updatedListing = await Listing.findByIdAndUpdate(req.params.id, req.body, {new: true});
        if (!updatedListing) {
            return res.status(404).json({message: 'Listing not found'});
        }
        res.status(200).json(updatedListing);
    } catch (error) {
        console.error('Error updating listing:', error);
        res.status(500).json({message: 'Failed to update listing'});
    }
});

// DELETE /api/listings/:id - Delete a listing by ID
router.delete('/:id', async (req, res) => {
    try {
        const deletedListing = await Listing.findByIdAndDelete(req.params.id);
        if (!deletedListing) {
            return res.status(404).json({message: 'Listing not found'});
        }
        res.status(200).json({message: 'Listing deleted successfully'});
    } catch (error) {
        console.error('Error deleting listing:', error);
        res.status(500).json({message: 'Failed to delete listing'});
    }
});
//            const response = await fetch(`http://localhost:5001/api/listings/${id}/bid`, {

router.post('/:id/bid', checkAuthentication, async (req, res) => {
    const {bid} = req.body;
    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({message: 'Listing not found'});
        }
        if (!req.user || !req.user.id) { // Use req.user.id from JWT token
            return res.status(401).json({message: 'User not authenticated'});
        }
        if (listing.endDate < new Date()) {
            return res.status(400).json({message: 'Bidding has ended for this listing'});
        }
        if (bid <= listing.current_high_bid) {
            return res.status(400).json({message: 'Bid must be higher than the current high bid'});
        }
        // Update the current high bid and bidder
        listing.current_high_bid = bid;
        listing.current_high_bidder = req.user.id; // Use req.user.id from authenticated user
        listing.bid_history.push({
                bid_amount: bid,
                bidder: req.user.id,
                bid_time: new Date()
            });
        await listing.save();
        res.status(200).json({message: 'Bid placed successfully', currentBid: listing.current_high_bid, listing});
    } catch (error) {
        console.error('Error placing bid:', error);
        res.status(500).json({message: 'Failed to place bid'});
    }
});

// Add a Q&A entry to a listing
router.post('/:id/qa', async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({message: 'Listing not found'});
        }
        listing.qa.push({
            question: req.body.question,
            question_user_ID: req.body.question_user_ID || req.user._id, // Use req.user._id if authenticated
            question_user_name: req.body.question_user_name,
            asked_at: new Date(),

        });
        await listing.save();
        res.status(201).json(listing.qa);
    } catch (error) {
        console.error('Error adding Q&A:', error);
        res.status(500).json({message: 'Failed to add Q&A'});
    }
});

// Update a Q&A entry in a listing --> answering a question and change vote count
router.put('/:id/qa/:qaId', async (req, res) => {
    const { vote, answer, userId } = req.body;

    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({message: 'Listing not found'});
        }
        const qaEntry = listing.qa.id(req.params.qaId);
        if (!qaEntry) {
            return res.status(404).json({message: 'Q&A entry not found'});
        }

        //  Handle voting logic
        if (typeof vote === 'number') {
            if (!userId) {
                return res.status(400).json({message: 'Missing user ID'});
            }

            if (![1, 0, -1].includes(vote)) {
                return res.status(400).json({ message: 'Invalid vote value' });
            }
            
            const userIdStr = String(userId);
            const existingVote = qaEntry.voters.find(v => String(v.user) === userIdStr);
            if (existingVote){
                // User has already voted
                if (vote=== 0) {
                    // Remove vote (cancel previous vote)
                    qaEntry.vote_count -= existingVote.vote;
                    qaEntry.voters = qaEntry.voters.filter(v => String(v.user) !== userIdStr);
                } else if (vote !== existingVote.vote) {
                    // Change vote (from +1 to -1 or vice versa)
                    qaEntry.vote_count -= existingVote.vote; // Remove old vote
                    qaEntry.vote_count += vote; // Add new vote
                    existingVote.vote = vote; // Update existing vote
                }
                // If vote === existing.vote, do nothing (same vote)
            } else {
                // First-time vote
                if (vote !== 0) {
                    qaEntry.vote_count += vote; // Add new vote
                    qaEntry.voters.push({ user: userId, vote: vote });
                }
            }
            
            // Ensure vote_count never goes negative
            if (qaEntry.vote_count < 0) {
                qaEntry.vote_count = 0;
                return res.status(400).json({message: 'Vote count cannot be negative'});
            }
        }
        // Handle answering the question logic
        if (answer !== undefined) {
            qaEntry.answer = answer;
            qaEntry.answered_at = new Date(); // Set answered_at to current time
        }

        await listing.save();
        res.status(200).json(qaEntry);
    } catch (error) {
        console.error('Error updating Q&A:', error);
        res.status(500).json({message: 'Failed to update Q&A'});
    }
});

// PUT /api/listings/:id/vote - Change vote count on listing
router.put('/:id/vote', async (req, res) => {
    const { vote, userId } = req.body;

    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({message: 'Listing not found'});
        }

        if (typeof vote !== 'number' || ![1, 0, -1].includes(vote)) {
            return res.status(400).json({message: 'Invalid vote value'});
        }

        if (!userId) {
            return res.status(400).json({message: 'Missing user ID'});
        }

        const userIdStr = String(userId);
        const existingVote = listing.voters.find(v => String(v.user) === userIdStr);

        if (existingVote) {
            // User has already voted
            if (vote === 0) {
                // Remove vote
                listing.vote_count -= existingVote.vote;
                listing.voters = listing.voters.filter(v => String(v.user) !== userIdStr);
            } else if (vote !== existingVote.vote) {
                // Change vote
                listing.vote_count -= existingVote.vote; // Remove old vote
                listing.vote_count += vote; // Add new vote
                existingVote.vote = vote; // Update existing vote
            }
        } else {
            // First-time vote
            if (vote !== 0) {
                listing.vote_count += vote; // Add new vote
                listing.voters.push({ user: userId, vote: vote });
            }
        }

        // Ensure vote_count never goes negative
        if (listing.vote_count < 0) {
            listing.vote_count = 0;
            return res.status(400).json({message: 'Vote count cannot be negative'});
        }

        await listing.save();
        res.status(200).json(listing);
    } catch (error) {
        console.error('Error updating vote:', error);
        res.status(500).json({message: 'Failed to update vote'});
    }
});

// activate pending listings for a seller
router.post('/activate-pending-stripe/:sellerId', async (req, res) => {
  try {
    const sellerId = req.params.sellerId;
    
    // Get updated user info
    const seller = await User.findById(sellerId);
    
    if (!seller.stripeAccountId || !seller.stripeOnboardingComplete) {
      return res.json({ 
        message: 'Seller has not completed Stripe setup',
        activatedCount: 0
      });
    }

    // Find all listings pending Stripe for this seller
    const pendingListings = await Listing.find({
      seller: sellerId,
      status: 'pending_stripe'
    });

    console.log(`Found ${pendingListings.length} pending listings for seller ${sellerId}`);

    let activatedCount = 0;
    
    // Verify Stripe account is ready
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const account = await stripe.accounts.retrieve(seller.stripeAccountId);
      
      if (account.charges_enabled && account.details_submitted && account.payouts_enabled) {
        // Activate all pending listings
        const updateResult = await Listing.updateMany(
          { 
            seller: sellerId, 
            status: 'pending_stripe' 
          },
          {
            status: 'active',
            stripeVerified: true,
            approvalNotes: 'Automatically activated after Stripe verification completed'
          }
        );
        
        activatedCount = updateResult.modifiedCount;
        console.log(`Activated ${activatedCount} listings for seller ${sellerId}`);
      }
    } catch (stripeError) {
      console.error('Stripe verification failed:', stripeError);
      return res.status(400).json({ 
        message: 'Stripe verification failed', 
        error: stripeError.message 
      });
    }

    res.json({ 
      message: `${activatedCount} listings activated`,
      activatedCount,
      totalPending: pendingListings.length
    });

  } catch (error) {
    console.error('Error activating listings:', error);
    res.status(500).json({ message: 'Failed to activate listings' });
  }
});


export default router;

