import { useEffect, useState } from 'react';
import { Box, Card, CardContent, CardMedia, Typography, Button, Chip, Divider, Stack } from '@mui/material';
import UserNavigation from '../components/features/user/userNavigation';
import { useNavigate } from 'react-router-dom';
//Auth
import { useAuth } from '../components/features/user/AuthContext';

export default function AuctionHistory() {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const user = JSON.parse(localStorage.getItem('user')) 
  const isAdmin = user && user.isAdmin ? user.isAdmin : false; // Check if user is admin
  const [cars, setCars] = useState([]);
  const { token } = useAuth(); //replaces localStorage
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approving, setApproving] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const fetchListings = async () => {
      try {
        //const token = localStorage.getItem('token');
        const endpoint = isAdmin ?  'http://localhost:5001/api/listings/' : 'http://localhost:5001/api/listings/active';
        const response = await fetch(endpoint, {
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


    
    fetchListings();
  }, [isAdmin]);

  useEffect(() => {
  const interval = setInterval(() => {
    setNow(new Date());
  }, 1000); // every second

  return () => clearInterval(interval); // cleanup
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
    const handleBuyerConfirm = async (listingId) => {
    try {
      
      const response = await fetch('http://localhost:5001/api/payment/confirm-deal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          listingId,
          //userId,  //todo can be removed, userID is already in the backend
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('Confirmation failed:', data.error);
        alert('Error: ' + data.error);
      } else {
        alert(`Buyer confirmed. Payment status: ${data.paymentStatus}`);
      }
    } catch (err) {
      console.error('Request error:', err);
      alert('Unexpected error occurred');
    }
  };




  const getStatusAttributes = (status) => {
    const map = {
      ended: {
        chipLabel: 'Auction done',
        chipColor: 'success',
        buttonColor: 'primary',
        buttonText: 'Yes, transaction completed!*',
      },
      draft: {
        chipLabel: 'Awaiting auction',
        chipColor: 'default',
        buttonColor: 'inherit',
        buttonText: 'Yes, transaction completed*',
      },
      cancelled: {
        chipLabel: 'Car transferred',
        chipColor: 'warning',
        buttonColor: 'success',
        buttonText: 'Transaction complete.',
      },
      active: {
        chipLabel: 'Active',
        chipColor: 'info',
        buttonColor: 'primary',
        buttonText: 'In progress',
      },
    };

    return map[status] || map.active;
  };



  const formatDuration = (ms) => {
  if (ms <= 0) return '0s';
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / 1000 / 60) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  return `${days}d ${hours}h ${minutes}min ${seconds}sec`;
};
const renderCard = (listing) => {
  const {
    _id,
    car,
    current_high_bid,
    current_high_bidder,
    endDate,
    payment,
    status,
  } = listing;

  
  const end = new Date(endDate);
  const ended = end <= now;
  const timeLeftMs = end - now;
  const timeLeft = formatDuration(timeLeftMs);
  const userId = user?._id;

  const isUserHighest = current_high_bidder === userId;
  const auctionWon = ended && isUserHighest;

  let chipLabel = '';
  let chipColor = 'default';

  if (ended && isUserHighest) {
    chipLabel = 'Auction won';
    chipColor = 'success';
  } else if (!ended && isUserHighest) {
    chipLabel = 'Highest bid';
    chipColor = 'warning';
  } else {
    chipLabel = 'Overbid';
    chipColor = 'error';
  }

const handleProceedToPayment = async (listing) => {
  try {
    // Fetch complete listing with seller details
    const response = await fetch(`http://localhost:5001/api/listings/${listing._id}`);
    if (!response.ok) throw new Error('Failed to fetch listing details');
    
    const fullListing = await response.json();
    console.log('Full listing data:', fullListing); // Debug log
    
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


    return (
    <Card key={_id} sx={{ display: 'flex', flexDirection: 'row', p: 2 }}>
      <Box sx={{ width: 200, mr: 2 }}>
        <CardMedia
          component="img"
          height="140"
          image={car?.exteriorImages?.[0] || 'https://cdn.pixabay.com/photo/2012/05/29/00/43/car-49278_960_720.jpg'}
          alt={`${car?.make} ${car?.model}`}
        />
      </Box>
      <CardContent sx={{ flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Chip label={chipLabel} color={chipColor} sx={{ mb: 1, fontWeight: 'bold' }} />
          <Typography variant="h6">
            last bid: {current_high_bid ? `${current_high_bid.toLocaleString()}€` : '-€'}
          </Typography>
        </Stack>

        <Typography variant="h6" gutterBottom>
          {car?.make} {car?.model} {car?.title ? `- ${car?.title}` : ''}
        </Typography>

        <Stack direction="row" spacing={4}>
          <Box>
            <Typography variant="body2">Model Year</Typography>
            <Typography>{car?.modelyear ?? 'N/A'}</Typography>
            <Typography variant="body2">Power</Typography>
            <Typography>{car?.power ? `${car.power} PS` : 'N/A'}</Typography>
          </Box>
          <Box>
            <Typography variant="body2">Transmission</Typography>
            <Typography>{car?.transmission ?? 'N/A'}</Typography>
            <Typography variant="body2">Kilometers</Typography>
            <Typography>{car?.kilometers ? `${car.kilometers.toLocaleString()} km` : 'N/A'}</Typography>
          </Box>
          <Box>
            <Typography variant="body2">Fuel Type</Typography>
            <Typography>{car?.fueltype ?? 'N/A'}</Typography>
            <Typography variant="body2">Lighting System</Typography>
            <Typography>LED Headlights</Typography>
          </Box>
        </Stack>

        <Box mt={2}>
  {ended ? (
    <Typography variant="body2" color="textSecondary">
      Auction ended
    </Typography>
  ) : (
    <Typography variant="body2" color="textSecondary">
      Time remaining: <strong>{timeLeft}</strong>
    </Typography>
  )}
</Box>
      </CardContent>

      <Box display="flex" alignItems="flex-end" p={2}>
        {auctionWon && !listing?.payment?.buyerConfirmed && (
    <Stack spacing={2}>
    <Button
      variant="contained"
      color="success"
      size="large"
      onClick={() => handleProceedToPayment(listing)}
      sx={{ minWidth: 200 }}
    >
      Proceed to Payment
    </Button>
    <Button
      variant="contained"
      color="primary"
      onClick={() => handleBuyerConfirm(_id)}
    >
      Mark as Completed
    </Button>
    </Stack>
  )}
      {/* Show payment completed status */}
    {auctionWon && listing?.payment?.buyerConfirmed && (
      <Chip 
        label="✅ Payment Completed" 
        color="success" 
        variant="filled"
        sx={{ fontSize: '1rem', p: 2 }}
      />
    )}

{/* Seller confirmation button*/}
  {status === 'ended' && listing.seller === userId && !listing?.payment?.sellerConfirmed && (
    <Button
      variant="contained"
      color="secondary"
      onClick={() => handleSellerConfirm(_id)}
    >
      {buttonText}
    </Button>
  )}
      </Box>
    </Card>
  );
};


  
  const renderSection = (title, statusKey, isWonSection = false) => {
  let filtered;
  
  if (isWonSection) {
    // ✅ Show auctions the user has won
    filtered = listings.filter((listing) => {
      const end = new Date(listing.endDate);
      const ended = end <= now;
      const isUserHighest = listing.current_high_bidder === user?._id;
      return ended && isUserHighest;
    });
  } else {
    filtered = listings.filter((listing) => listing.status === statusKey);
  }
  
  if (filtered.length === 0) return null;

  return (
    <>
      <Typography variant="h6" sx={{ mt: 3, mb: 2, fontWeight: 'bold' }}>
        {title}
      </Typography>
      <Stack spacing={3} mt={1}>
        {filtered.map(renderCard)}
      </Stack>
    </>
  );
};

  

  return (
    <UserNavigation>
        
      <Box sx={{ flexGrow: 1, padding: 0, backgroundColor: '#fff', margin: '0 auto' }}>
          <Typography variant="h5" mb={2}>
              Auction History
          </Typography>
          <Typography variant="body1" color="textSecondary" component="p" mb={3}>
              {isAdmin ? 'Here you can see all currently active listings.' : 'Here you can see your auction history and their current status.'}
          </Typography>
          {/*fetch all active listings*/}
          {loading && <Typography>Loading...</Typography>}
        {error && <Typography color="error">{error}</Typography>}
        {listings.length === 0 && !loading && (
            <Typography>No listings to show.</Typography>
        )}
        
        {/* ✅ Add Won Auctions section first */}
      {!isAdmin && renderSection('🏆 Auctions You Won', '', true)}

        {renderSection('Ended Listings', 'ended')}
      {renderSection('Active Listings', 'active')}
      {renderSection('Draft Listings', 'draft')}
      {renderSection('Cancelled Listings', 'cancelled')}
      </Box >
      
    </UserNavigation>
  );
}
