import { useEffect, useState } from 'react';
import { Box, Card, CardContent, CardMedia, Typography, Button, Chip, Stack } from '@mui/material';
import UserNavigation from '../components/features/user/userNavigation';
import { useAuth } from '../components/features/user/AuthContext'; 
import {useNavigate} from 'react-router-dom';

const formatDuration = (ms) => {
  if (ms <= 0) return '0s';
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / 1000 / 60) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  return `${days}d ${hours}h ${minutes}min ${seconds}sec`;
};

const getAuctionStatus = (listing, now) => {
  const { endDate, payment, current_high_bidder, status: dbStatus } = listing;
  const end = new Date(endDate);
  const ended = end <= now;
  const hasBids = current_high_bidder;

  // Prioritize database status
  if (dbStatus === 'sold') {
    return { label: 'Sold & Completed', color: 'success' };
  }

  if (ended && hasBids) {
    if (payment?.buyerConfirmed && payment?.sellerConfirmed) {
      return { label: 'Sold & Completed', color: 'success' };
    } else if (payment?.buyerConfirmed) {
      return { label: 'Payment Received - Confirm Delivery', color: 'warning' };
    } else {
      return { label: 'Awaiting Buyer Payment', color: 'info' };
    }
  }
  
  if (ended && !hasBids) {
    return { label: 'No Bids - Auction Ended', color: 'error' };
  }
  
  if (!ended && hasBids) {
    return { label: 'Live Auction - Has Bids', color: 'success' };
  }
  
  return { label: 'Live Auction', color: 'info' };
};

export default function ListingHistory() {
  const navigate = useNavigate();
  const { loading: authLoading, isAuthenticated, token, user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());
  const [pendingCars, setPendingCars] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(true);

  

  const userId = user?._id;
  
  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/listings/history', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setListings(data);
      } catch (error) {
        console.error('Fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && isAuthenticated) {
    fetchListings();}
  }, [authLoading, isAuthenticated, token]);
  
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSellerConfirm = async (listingId) => {
    if (!isAuthenticated) return alert('Not logged in');
    
    try {
      const response = await fetch('http://localhost:5001/api/payment/seller-confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ listingId }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert('Error: ' + data.error);
      } else {
        alert('Deal confirmed! The listing has been marked as sold.');
        // Update local state instead of full page reload
        setListings(prevListings => 
          prevListings.map(listing => 
            listing._id === listingId 
              ? { 
                  ...listing, 
                  status: 'sold',
                  payment: { 
                    ...listing.payment, 
                    sellerConfirmed: true,
                    status: 'captured'
                  }
                }
              : listing
          )
        );
      }
    } catch (err) {
      alert('Unexpected error occurred');
    }
  };


useEffect(() => {
  const fetchData = async () => {
    if (!authLoading && isAuthenticated && userId) {
      try {
        // Fetch both listings and pending cars in parallel
        const [listingsResponse, pendingCarsResponse] = await Promise.all([
          fetch('http://localhost:5001/api/listings/history', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`http://localhost:5001/api/cars/user/${userId}/pending`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
        ]);

        const listingsData = await listingsResponse.json();
        setListings(listingsData);

        if (pendingCarsResponse.ok) {
          const pendingData = await pendingCarsResponse.json();
          setPendingCars(pendingData.cars || []);
        } else {
          console.error('Failed to fetch pending cars');
          setPendingCars([]);
        }

      } catch (error) {
        console.error('Fetch error:', error);
        setError('Failed to load data');
      } finally {
        setLoading(false);
        setPendingLoading(false);
      }
    }
  };

  fetchData();
}, [authLoading, isAuthenticated, token, userId]);

  // Render Components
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

// Render pending cars
const renderPendingCard = (car) => {
  const { _id, make, model, title, modelyear, power, transmission, kilometers, fueltype, exteriorImages, createdAt } = car;

  return (
    <Card key={_id} sx={{ display: 'flex', flexDirection: 'row', p: 2, mb: 2 }}>
      {/* Car Image */}
      <Box sx={{ width: 200, mr: 2 }}>
        <CardMedia
          component="img"
          height="140"
          image={exteriorImages?.[0] || 'https://cdn.pixabay.com/photo/2012/05/29/00/43/car-49278_960_720.jpg'}
          alt={`${make} ${model}`}
        />
      </Box>

      {/* Car Content */}
      <CardContent sx={{ flex: 1 }}>
        {/* Status Chip */}
        <Box mb={2}>
          <Chip 
            label="Pending Review" 
            color="warning" 
            sx={{ fontWeight: 'bold' }} 
          />
        </Box>

        {/* Car Title */}
        <Typography variant="h6" gutterBottom>
          {make} {model} {title ? `- ${title}` : ''}
        </Typography>

        {/* Car Details */}
        <Stack direction="row" spacing={4}>
          <Box>
            <Typography variant="body2" color="text.secondary">Model Year</Typography>
            <Typography>{modelyear ?? 'N/A'}</Typography>
            <Typography variant="body2" color="text.secondary">Power</Typography>
            <Typography>{power ? `${power} PS` : 'N/A'}</Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Transmission</Typography>
            <Typography>{transmission ?? 'N/A'}</Typography>
            <Typography variant="body2" color="text.secondary">Kilometers</Typography>
            <Typography>{kilometers ? `${kilometers.toLocaleString()} km` : 'N/A'}</Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Fuel Type</Typography>
            <Typography>{fueltype ?? 'N/A'}</Typography>
          </Box>
        </Stack>


      </CardContent>

      {/* Right Column - Status Info */}
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'center',
          minWidth: 250,
          p: 2 
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'warning.main', mb: 1 }}>
            Under Review
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Your car is being reviewed by our team. You'll be notified once it's approved.
          </Typography>
          
          {/* Review progress chip */}
          <Chip 
            label="Review in progress" 
            color="info" 
            variant="outlined"
            size="small"
          />
        </Box>
      </Box>
    </Card>
  );
};

      

  const renderActionButtons = (listing) => {
    const { _id, status, payment, endDate } = listing;
    const end = new Date(endDate);
    const ended = end <= now;
    const hasBids = listing.current_high_bidder;

    return (
      <>
        {/* Seller confirmation button */}
        {status === 'ended' && payment?.buyerConfirmed && !payment?.sellerConfirmed && (
          <Button
            variant="contained"
            color="success"
            onClick={() => handleSellerConfirm(_id)}
            sx={{ mb: 1 }}
          >
            Confirm Delivery
          </Button>
        )}

        {/* Deal completed indicator */}
        {status === 'sold' && (
          <Chip 
            label="Deal Completed" 
            color="success" 
            variant="filled"
            sx={{ fontSize: '1rem', px: 2, py: 1, mb: 1 }}
          />
        )}

      {/* Button row for active listings */}
      {status === 'active' && (
        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
          <Button
            variant="outlined"
            color="primary"
            onClick={() => navigate(`/listing/${_id}`)}
          >
            View Auction
          </Button>
          
          {/* Delete button - only for active listings without bids */}
          {!hasBids && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => handleDeleteListing(_id)}
              data-listing-id={_id} // For loading state
              sx={{ minWidth: 100 }}
            >
              Delete
            </Button>
          )}
        </Box>
        )}

        
      {/* Delete button for ended listings without bids */}
      {status === 'ended' && !hasBids && (
        <Button
          variant="outlined"
          color="error"
          onClick={() => handleDeleteListing(_id)}
          data-listing-id={_id} // For loading state
          sx={{ mb: 1 }}
        >
          Delete
        </Button>
      )}


        {/* Waiting for payment indicator */}
        {status === 'ended' && hasBids && !payment?.buyerConfirmed && (
          <Chip 
            label="Awaiting Payment" 
            color="info" 
            variant="outlined"
            sx={{ fontSize: '1rem', px: 2, py: 1 }}
          />
        )}
      </>
    );
  };

// In Frontend/src/pages/ListingHistory.jsx - Add this complete function
const handleDeleteListing = async (listingId) => {
  if (!isAuthenticated) {
    alert('You must be logged in to delete listings');
    return;
  }
  
  try {
    // ✅ Find the listing to get car details for confirmation
    const listing = listings.find(l => l._id === listingId);
    if (!listing) {
      alert('Listing not found');
      return;
    }
    
    const carName = `${listing.car?.make || 'Unknown'} ${listing.car?.model || 'Car'}`;
    const hasBids = listing.current_high_bidder;
    
    // Check if listing can be deleted
    if (hasBids) {
      alert('Cannot delete listing that already has bids');
      return;
    }
    
    if (listing.status === 'sold') {
      alert('Cannot delete completed sales');
      return;
    }
    
    if (listing.payment && listing.payment.status !== 'canceled') {
      alert('Cannot delete listing with active payment');
      return;
    }
    
    // Enhanced confirmation dialog
    const confirmed = window.confirm(
      `Are you sure you want to delete the listing for "${carName}"?\n\n` +
      'This action will:\n' +
      '• Permanently remove the listing\n' +
      '• Cannot be undone\n' +
      '• Remove it from search results\n\n' +
      'Click OK to delete or Cancel to keep the listing.'
    );
    
    if (!confirmed) return;
    
    // Show loading state (optional)
    const deleteButton = document.querySelector(`[data-listing-id="${listingId}"]`);
    if (deleteButton) {
      deleteButton.disabled = true;
      deleteButton.textContent = 'Deleting...';
    }
    
    // Make DELETE request
    const response = await fetch(`http://localhost:5001/api/listings/${listingId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      // Handle different error types
      let errorMessage = 'Failed to delete listing';
      
      if (response.status === 403) {
        errorMessage = 'You can only delete your own listings';
      } else if (response.status === 404) {
        errorMessage = 'Listing not found';
      } else if (response.status === 400) {
        errorMessage = data.message || 'Cannot delete this listing';
      } else {
        errorMessage = data.error || data.message || errorMessage;
      }
      
      alert(`Error: ${errorMessage}`);
      return;
    }

    // Success - Update local state immediately
    setListings(prevListings => 
      prevListings.filter(listing => listing._id !== listingId)
    );
    
    // Show success message
    alert(`Listing for "${carName}" has been deleted successfully!`);
    
    // Optional: Log for debugging
    console.log('Listing deleted successfully:', data);
    
  } catch (error) {
    console.error('Delete listing error:', error);
    
    // Handle network errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      alert('Network error: Please check your internet connection and try again');
    } else {
      alert('Unexpected error occurred while deleting listing. Please try again.');
    }
  } finally {
    // Reset button state
    const deleteButton = document.querySelector(`[data-listing-id="${listingId}"]`);
    if (deleteButton) {
      deleteButton.disabled = false;
      deleteButton.textContent = 'Delete';
    }
  }
};

  const renderCard = (listing) => {
    const { _id, car, current_high_bid, endDate } = listing;
    const end = new Date(endDate);
    const ended = end <= now;
    const timeLeftMs = end - now;
    const timeLeft = formatDuration(timeLeftMs);
    
    const status = getAuctionStatus(listing, now);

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

        {/* Car Content - Left Column */}
        <CardContent sx={{ flex: 1 }}>
          {/* Status Chip */}
          <Box mb={2}>
            <Chip label={status.label} color={status.color} sx={{ fontWeight: 'bold' }} />
          </Box>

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
                {current_high_bid 
                  ? `Auction ended with final bid: €${current_high_bid.toLocaleString()}` 
                  : 'Auction ended with no bids'
                }
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Time remaining: <strong>{timeLeft}</strong>
              </Typography>
            )}
          </Box>
        </CardContent>

        {/* Right Column - Bid Info + Action Buttons (same as AuctionHistory) */}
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
              {ended ? 'Final bid:' : 'Current bid:'}
            </Typography>
            <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold' }}>
              {current_high_bid ? `€${current_high_bid.toLocaleString()}` : '€-'}
            </Typography>
            {/* Show different text based on bid status */}
            {current_high_bid ? (
              <Typography variant="body2" color="text.secondary">
                {listing.bid_history?.length || 1} bid(s)
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No bids yet
              </Typography>
            )}
          </Box>

          {/* Action Buttons at the bottom */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
            {renderActionButtons(listing)}
          </Box>
        </Box>
      </Card>
    );
  };


   // Seller-specific filtering logic
  const renderSection = (title, statusKey) => {
    let filtered;
    
    if (statusKey === 'active') {
      // Active listings you're selling
      filtered = listings.filter((listing) => listing.status === 'active');
    } else if (statusKey === 'ended') {
      // Ended auctions (waiting for payment or confirmation)
      filtered = listings.filter((listing) => listing.status === 'ended');
    } else if (statusKey === 'sold') {
      // Completed sales
      filtered = listings.filter((listing) => listing.status === 'sold');
    } else {
      // Fallback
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
          <Typography variant="h5">Please log in to view your listings.</Typography>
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

  // Main Render
  return (
    <UserNavigation>
      <Box sx={{ flexGrow: 1, p: 4, backgroundColor: '#fff' }}>
        {/* Header */}
        <Typography variant="h4" gutterBottom>
          My Listings
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Here you can see your listing history and their current status.
        </Typography>
        
        {/* Error State */}
        {error && (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        {/* Empty State */}
        {listings.length === 0 && pendingCars.length === 0 && !loading && !pendingLoading && (
          <Typography variant="body1" sx={{ fontWeight: 'bold', textAlign: 'center', mt: 4 }}>
            You don't have any listings yet. Create your first listing to see it here!
          </Typography>
        )}
        {/* Pending Cars Section - Show first */}
        {pendingLoading ? (
          <Box mb={4}>
            <Typography variant="h6" sx={{ mb: 2 }}>Loading pending cars...</Typography>
          </Box>
        ) : pendingCars.length > 0 ? (
          <Box mb={4}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: 'warning.main' }}>
              Pending Review ({pendingCars.length})
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              These cars are waiting for admin approval before going live.
            </Typography>
            <Stack spacing={2}>
              {pendingCars.map(renderPendingCard)}
            </Stack>
          </Box>
        ) : null}


        {/* Listing Sections - Seller perspective */}
        {renderSection('Active Auctions', 'active')}
        {renderSection('Ended Auctions', 'ended')}
        {renderSection('Completed Sales', 'sold')}
      </Box>
    </UserNavigation>
  );
}