import { useEffect, useState } from 'react';
import { Box, Card, CardContent, CardMedia, Typography, Button, Chip, Stack } from '@mui/material';
import UserNavigation from '../components/features/user/userNavigation';
import { useAuth } from '../components/features/user/AuthContext'; 
import {useNavigate} from 'react-router-dom';

export default function ListingHistory() {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { loading: authLoading, isAuthenticated, token } = useAuth();

  const STATUS_ATTRIBUTES = {
    active: {
      chipLabel: 'Live Auction',
      chipColor: 'info',
      buttonColor: 'primary',
      buttonText: 'In progress',
    },
    ended: {
      chipLabel: 'Auction Ended',
      chipColor: 'success',
      buttonColor: 'primary',
      buttonText: 'Confirm Deal Completed',
    },
    sold: {
      chipLabel: 'Sold & Completed',
      chipColor: 'success',
      buttonColor: 'success',
      buttonText: 'Deal Completed',
    },
  };

  const getStatusAttributes = (status) => STATUS_ATTRIBUTES[status] || STATUS_ATTRIBUTES.active;

  const getStatusMessage = (status, auctionDate, payment) => {
    switch (status) {
      case 'active':
        return `This auction is currently live and will end on ${auctionDate}`;
      case 'ended':
        if (payment?.buyerConfirmed && payment?.sellerConfirmed) {
          return 'Transaction completed successfully! Payment has been processed.';
        } else if (payment?.buyerConfirmed) {
          return 'Buyer has paid. Waiting for you to confirm delivery.';
        } else {
          return 'Auction ended. Waiting for buyer payment to complete the transaction.';
        }
      case 'sold':
        return 'The vehicle has been successfully sold and transferred to the buyer.';
      default:
        return `This auction was completed on ${auctionDate}`;
    }
  };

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
        // ✅ Refresh the listings to show updated status
        window.location.reload();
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

  /* fix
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
  */

  const renderCard = (listing) => {
    const { car, current_high_bid, endDate, status, _id, payment } = listing;
    const auctionDate = endDate ? new Date(endDate).toLocaleDateString() : 'Unknown';
    const { chipLabel, chipColor, buttonColor, buttonText } = getStatusAttributes(status);

    const shouldShowConfirmButton = status === 'ended' && 
                                  payment?.buyerConfirmed && 
                                  !payment?.sellerConfirmed;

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
              {status === 'active' ? 'Current bid: ' : 'Final bid: '}
              {current_high_bid ? `€${current_high_bid.toLocaleString()}` : '€-'}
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
            </Box>
          </Stack>

          <Box mt={2}>
            <Typography variant="body2">
              {getStatusMessage(status, auctionDate)}
            </Typography>
          </Box>
        </CardContent>

        <Box display="flex" alignItems="flex-end" p={2}>
        {shouldShowConfirmButton && (
          <Button
            variant="contained"
            color={buttonColor}
            onClick={() => handleSellerConfirm(_id)}
          >
            {buttonText}
          </Button>
          )}
        {/*Show "View Auction" button for active listings */}
        {status === 'active' && (
          <Button
            variant="outlined"
            color="primary"
            onClick={() => navigate(`/listing/${_id}`)}
            sx={{ ml: 1 }}
          >
            View Auction
          </Button>
        )}
        </Box>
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
        <Box sx={{ p: 4 }}>
              <Typography variant="h4" gutterBottom>
                Listing History
              </Typography>
              <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                Here you can see your listing history and their current status.
              </Typography>
              
              {loading && <Typography>Loading...</Typography>}
              {listings.length === 0 && !loading && (
                <Typography variant="body1" sx={{ fontWeight: 'bold', textAlign: 'center', mt: 4 }}>
                  You don't have any listings yet. Create your first listing to see it here!
                </Typography>
              )}

              {/* ✅ Only show the 3 valid statuses */}
              {renderSection('Active Auctions', 'active')}
              {renderSection('Ended Auctions', 'ended')}
              {renderSection('Sold Vehicles', 'sold')}
            </Box>
      </UserNavigation>
    );
  }
