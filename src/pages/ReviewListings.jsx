import UserNavigation from '../components/features/user/userNavigation';
import { Box, Typography, Button, Card, CardMedia, CardContent, Stack, Chip } from '@mui/material';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Snackbar, Alert } from '@mui/material';

export default function ReviewListings() {
  const user = JSON.parse(localStorage.getItem('user')) 
  const isAdmin = user && user.isAdmin ? user.isAdmin : false; // Check if user is admin
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approving, setApproving] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const [approvalResults, setApprovalResults] = useState({});
    const navigate = useNavigate();

  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch('http://localhost:5001/api/cars/pending', { headers });
        if (!res.ok) throw new Error('Failed to fetch pending cars');
        const data = await res.json();
        setCars(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, []);

  // Approve handler
  const handleApprove = async (carId) => {
    setError('');
    setApproving(carId);
    
    // ✅ Find the car to check Stripe status first
    const car = cars.find(c => c._id === carId);
    const { hasStripe } = getStripeStatus(car);
    
    if (!hasStripe) {
      setSnackbar({ 
        open: true, 
        message: `Cannot approve: Seller ${car.userID?.email || 'Unknown'} must complete Stripe Connect setup first!`, 
        severity: 'error' 
      });
      setApproving(null);
      return;
    }
    try {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch(`http://localhost:5001/api/cars/${carId}/approve`, {
            method: 'POST',
            headers,
        });

            if (!res.ok) {
      const errorData = await res.json();
      
      // Handle Stripe-related errors specifically
      if (errorData.error === 'STRIPE_REQUIRED') {
        setSnackbar({ 
          open: true, 
          message: `Cannot approve: Seller ${errorData.sellerEmail} must complete Stripe Connect setup first.`, 
          severity: 'error' 
        });
        return;
      }
      
      if (errorData.error === 'STRIPE_NOT_READY') {
        setSnackbar({ 
          open: true, 
          message: `Cannot approve: Seller's Stripe verification is incomplete.`, 
          severity: 'error' 
        });
        return;
      }
      
      throw new Error(errorData.message || 'Failed to approve car');
    }
      const result = await res.json();
      console.log('Approval result:', result);
      // ✅ Success - listing is now active
      setSnackbar({ 
        open: true, 
        message: 'Car approved and listing is live!', 
        severity: 'success' 
      });

      // Remove from pending list
      setCars((prev) => prev.filter((car) => car._id !== carId));

 } catch (err) {
setError(err.message);
    setSnackbar({ 
      open: true, 
      message: `Error: ${err.message}`, 
      severity: 'error' 
    });
  } finally {
    setApproving(null);
  }
};

const handleDisapprove = async (carId) => {
    setError('');
    setApproving(carId);
    try {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch(`http://localhost:5001/api/cars/${carId}/disapprove`, {
        method: 'POST',
        headers,
        });

        console.log('Response status:', res.status); // ✅ Debug log

        if (!res.ok) {
          let errorMessage = 'Failed to disapprove car';
          try {
            const errorData = await res.json();
            errorMessage = errorData.message || errorMessage;
            console.error('Error response:', errorData); // ✅ Debug log
          } catch (parseError) {
            console.error('Could not parse error response:', parseError);
          }
          throw new Error(errorMessage);
        }
        const result = await res.json();
        console.log('Disapprove result:', result); // ✅ Debug log

        setSnackbar({ 
          open: true, 
          message: 'Car disapproved successfully', 
          severity: 'success' 
        });
        // Remove the disapproved car from the list
        setCars((prev) => prev.filter((car) => car._id !== carId));
    } catch (err) {
    console.error('Disapprove error:', err); // ✅ Debug log
    setError(err.message);
    setSnackbar({ 
      open: true, 
      message: `Error disapproving car: ${err.message}`, 
      severity: 'error' 
    });
  } finally {
    setApproving(null);
  }
};

  // Helper function to get Stripe status
  const getStripeStatus = (car) => {
    const seller = car.userID;
    if (!seller) return { hasStripe: false, chip: null };
    
    const hasStripe = seller.stripeAccountId && seller.stripeOnboardingComplete;
    
    if (hasStripe) {
      return {
        hasStripe: true,
        chip: <Chip label="Stripe Ready" color="success" size="small" />
      };
    } else {
      return {
        hasStripe: false,
        chip: <Chip label="Stripe Setup Required" color="warning" size="small" />
      };
    }
  };

  // Helper function to get button text
const getButtonText = (car, isApproving) => {
  if (isApproving) return 'Checking Stripe...';
  
  const { hasStripe } = getStripeStatus(car);
  if (hasStripe) {
    return 'Approve & Publish';
  } else {
    return 'Blocked - No Stripe Setup';
  }
};

  // Handler for card clicks
  const handleCardClick = (car) => {
    // Navigate to listing page if it exists, or show car details
    if (car.listingId) {
      navigate(`/listing/${car.listingId}`);
    } else {
      // If no listing exists yet, show car preview
      navigate(`/car-preview/${car._id}`);
    }
  };

  return (
    <UserNavigation>

      <Box sx={{ flexGrow: 1, padding: 4, backgroundColor: '#fff', margin: '0 auto' }}>
        <Typography variant="h4" component="h3" gutterBottom>
            Review Listings
        </Typography>
        <Typography variant="body1" color="textSecondary" component="p">
            Here you can see listings submitted by users that are yet to be reviewed.
        </Typography>
        <Typography variant="h6" component="h4" gutterBottom>
            Note:
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p">
            * If you approve a listing, it will be published and visible to all users.
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p">
            * If you reject a listing, it will be marked as rejected in the system.
        </Typography>
         <Typography variant="body2" color="textSecondary" component="p">
            * If you have any questions or need assistance, please contact support.
        </Typography>
        {/* Updated notes to include Stripe info */}
        <Typography variant="h6" component="h4" gutterBottom sx={{ mt: 2 }}>
          Approval Process:
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p">
          * <strong>Stripe Ready:</strong> Car can be approved and will be immediately published
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p">
          * <strong>No Stripe:</strong> Car CANNOT be approved until seller completes Stripe Connect
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p">
          * <strong>Reject:</strong> Car will be marked as rejected
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p" sx={{ mt: 1, fontStyle: 'italic' }}>
          <strong>Note:</strong> Sellers must complete Stripe setup BEFORE submitting cars for approval.
        </Typography>
    </Box>

    <Box sx={{ padding: 2, backgroundColor: '#fff'}}>
        {loading && <Typography>Loading...</Typography>}
        {error && <Typography color="error">{error}</Typography>}
        {cars.length === 0 && !loading && (
            <Typography>No pending cars to review.</Typography>
        )}
        <Stack spacing={3} mt={2}>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
                </Snackbar>
            {cars.map((car) => {
                const { hasStripe, chip } = getStripeStatus(car);
            const approvalResult = approvalResults[car._id];
            return (
            <Card 
                key={car._id} 
                sx={{ 
                  display: 'flex', 
                  flexDirection: 'row', 
                  p: 2,
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: '#f5f5f5',
                    transform: 'translateY(-2px)',
                    boxShadow: 3
                  },
                  transition: 'all 0.2s ease-in-out'
                }}
                onClick={() => handleCardClick(car)}
              >
                <Box sx={{ width: 200, mr: 2 }}>
                <CardMedia
                    component="img"
                    height="140"
                    image={car.exteriorImages?.[0] || 'https://placehold.co/400x300?text=No+Image'}
                    alt={`${car.make} ${car.model}`}
                />
                </Box>
                <CardContent sx={{ flex: 1 }}>
                    {/* ✅ Header with title and Stripe status */}
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6">
                        {car.make} {car.model} ({car.modelyear})
                    </Typography>
                    {chip}
                    </Stack>
                    {/* ✅ Show seller info */}
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        <strong>Seller:</strong> {car.userID?.username || car.userID?.email || 'Unknown'}
                    </Typography>
                    {/* ✅ Condensed key info only */}
                    <Stack direction="row" spacing={3} sx={{ mb: 2 }}>
                        <Typography variant="body2">
                            <strong>Price:</strong> €{car.thresholdPrice?.toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                            <strong>Power:</strong> {car.power} PS
                        </Typography>
                        <Typography variant="body2">
                            <strong>Km:</strong> {car.kilometers?.toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                            <strong>Fuel:</strong> {car.fueltype}
                        </Typography>
                    </Stack>
                {/* ✅ Show approval result if exists */}
                  {approvalResult && (
                    <Alert severity="info" sx={{ mt: 2, mb: 2 }}>
                      <strong>Status:</strong> {approvalResult.message}
                    </Alert>
                  )}
                  {/* ✅ Warning for no Stripe */}
                  {!hasStripe && !approvalResult && (
                    <Alert severity="error" sx={{ mt: 1, mb: 1, py: 0.5 }}>
                      <Typography variant="body2">
                        <strong>Blocked:</strong> Seller must complete Stripe Connect before approval is possible.
                      </Typography>
                    </Alert>
                  )}
                  
                  <Box sx={{ mt: 2 }} onClick={(e) => e.stopPropagation()}>
                <Button
                    variant="contained"
                    color={hasStripe ? "success" : "error"}
                    sx={{ 
                      mt: 2,
                      opacity: hasStripe ? 1 : 0.6, // ✅ Visual indication when disabled
                      cursor: hasStripe ? 'pointer' : 'not-allowed'
                    }}
                    disabled={approving === car._id || approvalResult?.status === 'approved' || !hasStripe}
                    onClick={() => {
                      if (!hasStripe) {
                        // ✅ Show specific error message
                        setSnackbar({ 
                          open: true, 
                          message: `❌ Cannot approve: Seller must complete Stripe setup first!`, 
                          severity: 'error' 
                        });
                        return;
                      }
                      handleApprove(car._id);
                    }}
                    >
                      {getButtonText(car, approving === car._id)}
                </Button>
                <Button
                    variant="contained"
                    color="error"
                    sx={{ mt: 2, ml: 2 }}
                    disabled={approving === car._id}
                    onClick={() => handleDisapprove(car._id)}
                    >
                    {approving === car._id ? 'Processing...' : 'Disapprove'}
                    </Button>
                    </Box>
                </CardContent>
            </Card>
            );
            })}
        </Stack>
    </Box>
    
       
    
    </UserNavigation>
  );
}