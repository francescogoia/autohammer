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

  const renderCard = (listing) => {
    const { car, current_high_bid, endDate, status, _id } = listing;
    const auctionDate = endDate ? new Date(endDate).toLocaleDateString() : 'Unknown';
    const { chipLabel, chipColor, buttonColor, buttonText } = getStatusAttributes(status);

    return (
      <Card key={_id} sx={{ display: 'flex', flexDirection: 'row', p: 2 }}>
      <Box >
          <CardMedia
            component="img"
            height="140"
            image={car?.exteriorImages?.[0] || 'https://cdn.pixabay.com/photo/2012/05/29/00/43/car-49278_960_720.jpg'}
            alt={`${car?.make} ${car?.model}`}
          />
        </Box>
        <CardContent sx={{ flex: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Chip label={chipLabel} color={chipColor} sx={{ mb: 1 }} />
            <Typography variant="h6">
              current bid: {current_high_bid ? `${current_high_bid.toLocaleString()}€` : '-€'}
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
            {status === 'draft' ? (
              <Typography variant="body2">
                This auction is currently awaiting its desired auction date on <strong>{auctionDate}</strong>
              </Typography>
            ) : status === 'ended' ? (
              <Typography variant="body2">
                The amount will be transferred once the buyer receives the car!
              </Typography>
            ) : (
              <Typography variant="body2">
                This auction ends on <strong>{auctionDate}</strong>
              </Typography>
            )}
          </Box>
        </CardContent>
        
         <Box display="flex" alignItems="flex-end" p={2}>
          {status === 'ended' && !listing?.payment?.buyerConfirmed && (
            <Button
              variant="contained" 
              color={buttonColor}
              onClick={() => handleBuyerConfirm(_id)}
            >
              {buttonText}
            </Button>
          )}
        </Box>
       {/*
        <Box display="flex" alignItems="flex-end" p={2}>
          <Button variant="contained" color={buttonColor}>{buttonText}</Button>
        </Box>
        */}
      </Card>
    );
  };

  const renderSection = (title, statusKey) => {
    const filtered = listings.filter((listing) => listing.status === statusKey);
    if (filtered.length === 0) return null;

    return (
      <>
        <Typography variant="h6" sx={{ mt: 4 }}>{title}</Typography>
        <Stack spacing={3} mt={1}>
          {filtered.map(renderCard)}
        </Stack>
      </>
    );
  };

  return (
    <UserNavigation>
        
      <Box sx={{ flexGrow: 1, padding: 4, backgroundColor: '#fff', margin: '0 auto' }}>
          <Typography variant="h4" component="h3" gutterBottom>
              Auction History
          </Typography>

          <Typography variant="body1" color="textSecondary" component="p">
              {isAdmin ? 'Here you can see all currently active listings.' : 'Here you can see your active listings and their current status.'}
          </Typography>
          {/*fetch all active listings*/}
          {loading && <Typography>Loading...</Typography>}
        {error && <Typography color="error">{error}</Typography>}
        {listings.length === 0 && !loading && (
            <Typography>No listings to show.</Typography>
        )}
      </Box>
      {renderSection('Active Listings', 'active')}
      {renderSection('Draft Listings', 'draft')}
      {renderSection('Ended Listings', 'ended')}
      {renderSection('Cancelled Listings', 'cancelled')}
    </UserNavigation>
  );
}
