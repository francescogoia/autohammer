import { useEffect, useState } from 'react';
import { Box, Card, CardContent, CardMedia, Typography, Button, Chip, Divider, Stack } from '@mui/material';
import UserNavigation from '../components/features/user/userNavigation';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/features/user/AuthContext';

const LISTING_ENDPOINTS = {
  ADMIN: 'http://localhost:5001/api/listings/',
  USER: 'http://localhost:5001/api/listings/active'
};

const formatDuration = (ms) => {
  if (ms <= 0) return '0s';
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / 1000 / 60) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  return `${days}d ${hours}h ${minutes}min ${seconds}sec`;
};

const getAuctionStatus = (listing, userId, now) => {
  const { current_high_bidder, endDate, payment } = listing;
  const end = new Date(endDate);
  const ended = end <= now;
  const isUserHighest = current_high_bidder === userId;
  const auctionWon = ended && isUserHighest;

  if (ended && isUserHighest) {
    if (payment?.status === 'captured' || payment?.buyerConfirmed) {
      return { label: 'Paid & Completed', color: 'success' };
    }
    return { label: 'Auction Won - Payment Pending', color: 'warning' };
  }
  
  if (!ended && isUserHighest) {
    return { label: 'Currently Winning', color: 'info' };
  }
  
  if (ended) {
    return { label: 'Auction Lost', color: 'error' };
  }
  
  return { label: 'Outbid', color: 'error' };
};

export default function AuctionHistory() {

  const navigate = useNavigate();
  const { token, isAuthenticated, loading: authLoading, user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());
  const isAdmin = Boolean(user?.isAdmin);
  const userId = user?._id;
  const [featureMessages, setFeatureMessages] = useState({});

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const token = localStorage.getItem('token');
        const endpoint = isAdmin ? LISTING_ENDPOINTS.ADMIN : LISTING_ENDPOINTS.USER;
        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setListings(data);
      } catch (error) {
        console.error('Fetch error:', error);
        setError('Failed to fetch listings');
      } finally {
        setLoading(false);
      }
    };


    if (isAuthenticated && token) {
      fetchListings();
    }
  }, [isAdmin, token, isAuthenticated]);

  useEffect(() => {
  const interval = setInterval(() => {
    setNow(new Date());
  }, 1000); // every second

  return () => clearInterval(interval);
}, []);

  // If not logged in, show:

  if (!isAuthenticated && !authLoading) {
    return (
      <UserNavigation>
        <Typography>Please log in to view your auction hisory.</Typography>
      </UserNavigation>
    );
  }
  

  //Payment
    // Proceed to payment handler
  const handleProceedToPayment = async (listing) => {
  try {
    // Fetch complete listing with seller details
    const response = await fetch(`http://localhost:5001/api/listings/${listing._id}`);
    if (!response.ok) throw new Error('Failed to fetch listing details');
    
    const fullListing = await response.json();
    
    // Navigate with complete data
    navigate('/payment', { 
      state: { 
        listing: fullListing,
        winningBid: {
          amount: listing.current_high_bid,
          bidder: listing.current_high_bidder
        }
      } 
    });
  } catch (error) {
    console.error('Error fetching listing details:', error);
    // Fallback: navigate with available data
    navigate('/payment', { 
      state: { 
        listing: {
          ...listing,
          seller: { _id: listing.seller } // Basic seller info
        },
        winningBid: {
          amount: listing.current_high_bid,
          bidder: listing.current_high_bidder
        }
      } 
    });
  }
};
  // Seller confirmation handler
  const handleSellerConfirm = async (listingId) => {
    try {
      const response = await fetch('http://localhost:5001/api/payment/confirm-deal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          listingId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('Seller confirmation failed:', data.error);
        alert('Error: ' + data.error);
      } else {
        alert(`Seller confirmed. Transaction completed!`);
        window.location.reload()
      }
    } catch (err) {
      console.error('Request error:', err);
      alert('Unexpected error occurred');
    }
  };

  const renderCarDetails = (car) => (
    <Stack direction="row" spacing={4}>
      <Box>
        <Typography variant="body2" color="text.secondary">Model Year</Typography>
        <Typography>{car?.modelyear ?? 'N/A'}</Typography>
        <Typography variant="body2" color="text.secondary">Power</Typography>
        <Typography>{car?.power ? `${car.power} PS` : 'N/A'}</Typography>
      </Box>
      <Box>
        <Typography variant="body2" color="text.secondary">Transmission</Typography>
        <Typography>{car?.transmission ?? 'N/A'}</Typography>
        <Typography variant="body2" color="text.secondary">Kilometers</Typography>
        <Typography>{car?.kilometers ? `${car.kilometers.toLocaleString()} km` : 'N/A'}</Typography>
      </Box>
      <Box>
        <Typography variant="body2" color="text.secondary">Fuel Type</Typography>
        <Typography>{car?.fueltype ?? 'N/A'}</Typography>
      </Box>
    </Stack>
  );
  const handleFeatureListing = async (listingId) => {
  try {
    const response = await fetch(`http://localhost:5001/api/listings/${listingId}/feature`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();
    if (!response.ok) {
      setFeatureMessages(prev => ({
        ...prev,
        [listingId]: data.message || 'Failed to feature listing'
      }));
    } else {
      setFeatureMessages(prev => ({
        ...prev,
        [listingId]: 'Listing marked as featured!'
      }));
    }
  } catch (err) {
    setFeatureMessages(prev => ({
      ...prev,
      [listingId]: 'Unexpected error occurred'
    }));
  }
};

  const renderActionButtons = (listing) => {
    const { _id, status, payment, seller } = listing;
    const end = new Date(listing.endDate);
    const ended = end <= now;
    const isUserHighest = listing.current_high_bidder === userId;
    const auctionWon = ended && isUserHighest;
    const isUserSeller = seller === userId;

    return (
      <>
        {/* Payment button for auction winners */}
        {auctionWon && !payment?.buyerConfirmed && (
          <Button
            variant="contained"
            color="success"
            size="large"
            onClick={() => handleProceedToPayment(listing)}
            sx={{ minWidth: 200 }}
          >
            Proceed to Payment
          </Button>
        )}

        {/* Payment completed indicator */}
        {auctionWon && payment?.buyerConfirmed && (
          <Chip 
            label="Payment Completed" 
            color="success" 
            variant="filled"
            sx={{ fontSize: '1rem', p: 2 }}
          />
        )}

        {/* Seller confirmation button */}
        {status === 'ended' && isUserSeller && !payment?.sellerConfirmed && payment?.status === 'captured' && (
          <Button
            variant="contained"
            color="secondary"
            onClick={() => handleSellerConfirm(_id)}
          >
            Confirm Delivery
          </Button>
        )}

        {/* Bid button for active auctions */}
        {!ended && !isUserHighest && !isAdmin && (
          <Button
            variant="outlined"
            color="primary"
            onClick={() => navigate(`/listing/${_id}`)}
          >
            Place Bid
          </Button>
        )}
        {/* View listing button for admins */}
        {isAdmin && (
          <Button
            variant="outlined"
            color="primary"
            onClick={() => navigate(`/listing/${_id}`)}
          >
            View Listing
          </Button>
        )}
        {/* Mark as featured button to update isFeatured boolean in DB */}
        {isAdmin && !listing.is_featured && status != 'ended' && status === 'active' && (
          featureMessages[listing._id] ? (
          <Typography color={featureMessages[listing._id].includes('error') ? 'error' : 'success'} sx={{ ml: 2 }}>
            {featureMessages[listing._id]}
          </Typography>
        ) : (
          <Button
            variant="contained"
            color="warning"
            onClick={() => handleFeatureListing(listing._id)}
          >
            Feature Listing
          </Button>
        )
        )}
      </>
    );
  };

    const renderCard = (listing) => {
    const { _id, car, current_high_bid, endDate } = listing;
    const end = new Date(endDate);
    const ended = end <= now;
    const timeLeftMs = end - now;
    const timeLeft = formatDuration(timeLeftMs);
    const isUserHighest = listing.current_high_bidder === userId;
    const auctionWon = ended && isUserHighest;
    
    const status = getAuctionStatus(listing, userId, now);

    return (
      <Card key={_id} sx={{ display: 'flex', flexDirection: 'row', p: 2, mb: 2 }}>
        {/* Car Image */}
        <Box sx={{ width: 200, mr: 2 }}>
          <CardMedia
            component="img"
            height="140"
            image={car?.exteriorImages?.[0] || 'https://cdn.pixabay.com/photo/2012/05/29/00/43/car-49278_960_720.jpg'}
            alt={`${car?.make} ${car?.model}`}
          />
        </Box>

        {/* Car Content */}
        <CardContent sx={{ flex: 1 }}>
          {/* Header */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            {!isAdmin && (
              <Chip label={status.label} color={status.color} sx={{ fontWeight: 'bold' }} />
            )}
          </Stack>

          {/* Car Title */}
          <Typography variant="h6" gutterBottom>
            {car?.make} {car?.model} {car?.title ? `- ${car?.title}` : ''}
          </Typography>

          {/* Car Details */}
          {renderCarDetails(car)}

          {/* Time Status */}
          <Box mt={2}>
            {ended ? (
              <Typography variant="body2" color="text.secondary">
                {auctionWon ? 'Congratulations! You won this auction!' : 'Auction ended - You were outbid'}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Time remaining: <strong>{timeLeft}</strong>
              </Typography>
            )}
          </Box>
        </CardContent>

        {/* Right Column - Bid Info + Action Buttons */}
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'space-between', 
          alignItems: 'flex-end',
          minWidth: 250,
          p: 2 
        }}
      >
        {/* Bid Information at the top */}
        <Box sx={{ textAlign: 'right', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            {auctionWon ? 'Winning bid:' : 'Current bid:'}
          </Typography>
          <Typography variant="h5" color="company.primary" sx={{ fontWeight: 'bold' }}>
            {current_high_bid ? `€${current_high_bid.toLocaleString()}` : '€-'}
          </Typography>
        </Box>

        {/* Action Buttons at the bottom */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
          {renderActionButtons(listing)}
        </Box>
      </Box>
      </Card>
    );
  };

    const renderSection = (title, statusKey, isWonSection = false) => {
    let filtered;
    // Admin sees ALL listings, users see only their participated listings
    if (isAdmin) {
      if (statusKey === 'active') {
        filtered = listings.filter(listing => listing.status === 'active');
      } else if (statusKey === 'ended') {
        filtered = listings.filter(listing => listing.status === 'ended');
      } else if (statusKey === 'sold') {
        filtered = listings.filter(listing => listing.status === 'sold');
      } else {
        // For any other status
        filtered = listings.filter(listing => listing.status === statusKey);
      }
      if (filtered.length === 0) return null;

      return (
        <Box mb={4}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            {title} ({filtered.length})
          </Typography>
          <Stack spacing={2}>
            {filtered.map(renderCard)}
          </Stack>
        </Box>
      );

    } else {
      if (isWonSection) {
        // Auctions you won (ended + you're highest bidder + not yet sold)
        filtered = listings.filter((listing) => {
          const end = new Date(listing.endDate);
          const ended = end <= now;
          const isUserHighest = listing.current_high_bidder === userId;
          const auctionWon = ended && isUserHighest;
          return auctionWon && listing.status === 'ended';
        });
      } else if (statusKey === 'active') {
        // Active listings where you have bid or are currently winning
        filtered = listings.filter((listing) => {
          const isUserHighest = listing.current_high_bidder === userId;
          const hasBid = listing.bid_history?.some(bid => bid.bidder === userId);
          return listing.status === 'active' && (isUserHighest || hasBid);
        });
      } else if (statusKey === 'ended') {
        // Ended auctions you participated in (but didn't win)
        filtered = listings.filter((listing) => {
          const end = new Date(listing.endDate);
          const ended = end <= now;
          const isUserHighest = listing.current_high_bidder === userId;
          const hasBid = listing.bid_history?.some(bid => bid.bidder === userId);
          return listing.status === 'ended' && hasBid && !isUserHighest;
        });
      } else if (statusKey === 'sold') {
        // Listings you actually acquired (won and completed transaction)
        filtered = listings.filter((listing) => {
          const isUserBuyer = listing.payment?.buyer === userId;
          return listing.status === 'sold' && isUserBuyer;
        });
      } else {
        // Fallback for other statuses
        filtered = listings.filter((listing) => listing.status === statusKey);
      }
      
      if (filtered.length === 0) return null;

      return (
        <Box mb={4}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            {title}
          </Typography>
          <Stack spacing={2}>
            {filtered.map(renderCard)}
          </Stack>
        </Box>
      );
    };
    // Early Returns
    if (!isAuthenticated && !authLoading) {
      return (
        <UserNavigation>
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h5">Please log in to view your auction history.</Typography>
          </Box>
        </UserNavigation>
      );
    }

    if (loading) {
      return (
        <UserNavigation>
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography>Loading...</Typography>
          </Box>
        </UserNavigation>
      );
    }
}
  // Main Render
  return (
    <UserNavigation>
      <Box sx={{ flexGrow: 1, p: 4, backgroundColor: '#fff' }}>
        {/* Header */}
        <Typography variant="h4" gutterBottom>
          Auction History
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          {isAdmin 
            ? 'Here you can see all currently active listings.' 
            : 'Here you can see your auction history and their current status.'
          }
        </Typography>

        {/* Error State */}
        {error && (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        {/* Empty State */}
        {listings.length === 0 && !loading && (
          <Typography variant="body1" sx={{ fontWeight: 'bold', textAlign: 'center', mt: 4 }}>
            {isAdmin 
              ? 'No listings found in the system.'
              : 'Currently you don\'t have any auction history. Once you start bidding you will see it here.'
            }
          </Typography>
        )}

        {/* Auction Sections */}
        {isAdmin ? (
          // Admin sections - show ALL listings by status
          <>
            {renderSection('Active Listings', 'active')}
            {renderSection('Ended Listings', 'ended')}
            {renderSection('Sold Listings', 'sold')}
          </>
        ) : (
          // User sections - show only participated listings
          <>
            {renderSection('Auctions You Won', '', true)}
            {renderSection('Active Bids', 'active')}
            {renderSection('Lost Auctions', 'ended')}
            {renderSection('Acquired Listings', 'sold')}
          </>
        )}
      </Box>
    </UserNavigation>
  );
}
