import { useEffect, useState } from 'react';
import { Box, Card, CardContent, CardMedia, Typography, Button, Chip, Divider, Stack } from '@mui/material';
import UserNavigation from '../components/features/user/userNavigation';

//Auth
import { useAuth } from '../components/features/user/AuthContext';

export default function AuctionHistory() {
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



 //TODO Can be removed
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

  <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
    <CardContent sx={{ flex: '1 1 auto', pb: 0 }}>
      {/* Top Row: Chip & Last Bid */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
        <Chip label={chipLabel} color={chipColor} sx={{ fontWeight: 'bold' }} />
        <Typography variant="h6">
          last bid: {current_high_bid ? `${current_high_bid.toLocaleString()}€` : '-€'}
        </Typography>
      </Box>

      {/* Car Info */}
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

      {/* Timer */}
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

    {/* Bottom Row: Button aligned right */}
    <Box display="flex" justifyContent="flex-end" alignItems="center" p={2}>
      {status === 'ended' && current_high_bidder === userId && !listing?.payment?.buyerConfirmed && (
        <Button
          variant="contained"
          color="primary"
          onClick={() => handleBuyerConfirm(_id)}
        >
          YES, TRANSACTION COMPLETED*
        </Button>
      )}
      {status === 'active' && !isUserHighest && (
        <Button
          variant="contained"
          color="error"
          href={`/listing/${_id}`}
        >
          You’ve been overbid – Bid again
        </Button>
      )}
    </Box>
  </Box>
</Card>

  );
};




/*
{/* Todo can maybe be removed *//*}
  {status === 'ended' && listing.seller === userId && !listing?.payment?.sellerConfirmed && (
    <Button
      variant="contained"
      color="secondary"
      onClick={() => handleSellerConfirm(_id)}
    >
      {buttonText}
    </Button>
  )}
*/


  
  const renderSection = (title, statusKey) => {
    const filtered = listings.filter((listing) => listing.status === statusKey);
    if (filtered.length === 0) return null;

    return (
      <>
        <Typography variant="h6" sx={{ mt: 1 }}>{title}</Typography>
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
            <Typography variant="body1" sx={{ fontWeight: 'bold', mt: 2, textAlign: 'left'}}>
            Currently you don’t have any auction history. Once you start bidding you will see it here.
            </Typography>

            
        )}
      {renderSection('Ended Listings', 'ended')}
      {renderSection('Active Listings', 'active')}
      {renderSection('Draft Listings', 'draft')}
      {renderSection('Cancelled Listings', 'cancelled')}
      </Box >
      
    </UserNavigation>
  );
}
