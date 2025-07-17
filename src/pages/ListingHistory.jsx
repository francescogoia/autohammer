import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Chip,
  Stack
} from '@mui/material';
import UserNavigation from '../components/features/user/userNavigation';
//Auth
import { useAuth } from '../components/features/user/AuthContext'; 

export default function ListingHistory() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState(null);
  const { loading: authLoading, isAuthenticated, token } = useAuth();

  const STATUS_ATTRIBUTES = {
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
    transferred: {
      chipLabel: 'Car transferred',
      chipColor: 'warning',
      buttonColor: 'success',
      buttonText: 'Car transferred',
    },
    cancelled: {
      chipLabel: 'Cancelled',
      chipColor: 'warning',
      buttonColor: 'success',
      buttonText: 'Cancelled',
    },
    active: {
      chipLabel: 'Active',
      chipColor: 'info',
      buttonColor: 'primary',
      buttonText: 'In progress',
    },
  };

  const getStatusAttributes = (status) => STATUS_ATTRIBUTES[status] || STATUS_ATTRIBUTES.active;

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
      fetchListings();
    }
  }, [authLoading, isAuthenticated]);

  if (!isAuthenticated && !authLoading) {
    return (
      <UserNavigation>
        <Typography>Please log in to view your listings.</Typography>
      </UserNavigation>
    );
  }

  const handleSellerConfirm = async (listingId) => {
    if (!isAuthenticated) return alert('Not logged in');
    try {
      const response = await fetch('http://localhost:5001/api/payment/confirm-deal', {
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
        alert(`Seller confirmed. Payment status: ${data.paymentStatus}`);
      }
    } catch (err) {
      alert('Unexpected error occurred');
    }
  };

  const handleOpenDeleteDialog = (listingId) => {
    setSelectedListingId(listingId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedListingId) return;

    try {
      const response = await fetch(`http://localhost:5001/api/listings/${selectedListingId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        alert(`Error: ${data.error || 'Could not delete listing.'}`);
      } else {
        setListings((prev) => prev.filter((l) => l._id !== selectedListingId));
      }
    } catch (err) {
      alert('Unexpected error occurred while deleting listing.');
    } finally {
      setDeleteDialogOpen(false);
      setSelectedListingId(null);
    }
  };

  const getStatusMessage = (status, auctionDate) => {
    switch (status) {
      case 'draft':
        return `This auction is awaiting its desired auction date on ${auctionDate}`;
      case 'ended':
        return 'The amount will be transferred once the buyer receives the car!';
      case 'transferred':
        return 'The vehicle has been successfully transferred to the buyer.';
      default:
        return `This auction was completed on ${auctionDate}`;
    }
  };

  const renderCard = (listing) => {
    const { car, current_high_bid, endDate, status, _id } = listing;
    const auctionDate = endDate ? new Date(endDate).toLocaleDateString() : 'Unknown';
    const { chipLabel, chipColor, buttonColor, buttonText } = getStatusAttributes(status);

    return (
      <Card key={_id} sx={{ display: 'flex', flexDirection: 'row', p: 2 }}>
        <Box sx={{ width: 200, mr: 2 }}>
          <CardMedia
            component="img"
            height="140"
            image={car?.exteriorImages?.[0]}
            alt={`${car?.make} ${car?.model}`}
          />
        </Box>
        <CardContent sx={{ flex: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Chip label={chipLabel} color={chipColor} sx={{ mb: 1 }} />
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
          <Stack
  direction="row"
  justifyContent="space-between"
  alignItems="flex-end"
  sx={{ mt: 2 }}
>
  <Typography variant="h6">
    last bid: {current_high_bid ? `${current_high_bid.toLocaleString()}€` : '-€'}
  </Typography>

  <Box display="flex" gap={1}>
    {status === 'ended' && !listing?.payment?.sellerConfirmed && (
      <Button
        variant="contained"
        color={buttonColor}
        onClick={() => handleSellerConfirm(_id)}
      >
        {buttonText}
      </Button>
    )}
    {status === 'draft' && (
      <Button
        variant="outlined"
        color="error"
        onClick={() => handleOpenDeleteDialog(_id)}
      >
        Delete Draft
      </Button>
    )}
  </Box>
</Stack>

          <Box mt={2}>
            <Typography variant="body2">
              {getStatusMessage(status, auctionDate)}
            </Typography>
          </Box>
        </CardContent>
        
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
      <Typography variant="h5" mb={2}>Listing History</Typography>
      <Typography variant="body1" color="textSecondary" component="p">
        {'Here you can see your listing history and and their current status.'}
      </Typography>

      {loading && <Typography>Loading...</Typography>}

      {listings.length === 0 && !loading && (
        <Typography variant="body1" sx={{ fontWeight: 'bold', mt: 2, textAlign: 'left' }}>
          Currently you don’t have any listings to show.
        </Typography>
      )}

      {renderSection('Active Listings', 'active')}
      {renderSection('Draft Listings', 'draft')}
      {renderSection('Ended Listings', 'ended')}
      {renderSection('Cancelled Listings', 'cancelled')}
      {renderSection('Transferred Listings', 'transferred')}

      {/* === Delete Draft Dialog === */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Draft Listing</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this draft listing? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </UserNavigation>
  );
}
