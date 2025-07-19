import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Box, Typography, Paper } from '@mui/material';
import CheckoutForm from '../components/CheckoutForm';
import { useAuth } from '../components/features/user/AuthContext';
import UserNavigation from '../components/features/user/userNavigation';

// Use your actual Stripe publishable key
const stripePromise = loadStripe('pk_test_51RlFypPBbS1ARjtd3ifY0etMVpTAUW1Foe9G1eLS5mkCw7Km4hPr68W5VpoBvoqViIFX19xWCIZzXoflmQrcSEVt00gvDWzVXv');

export default function Payment() {
  const location = useLocation();
  const { listing, winningBid } = location.state || {};
  const { user, isAuthenticated } = useAuth();

  
  
  // Add debug logs
  console.log('Payment page - location.state:', location.state);
  console.log('Payment page - listing:', listing);
  console.log('Payment page - listing.seller:', listing?.seller);
  
  

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect if no payment data
  if (!listing || !winningBid) {
    return <Navigate to="/auction-history" replace />;
  }

  // Verify user is the winner
  if (listing.current_high_bidder !== user._id) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 5, p: 3 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            Access Denied
          </Typography>
          <Typography variant="body1">
            You are not authorized to make payment for this auction.
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <UserNavigation>
      <Box sx={{ maxWidth: 800, mx: 'auto', mt: 3, p: 2 }}>
        {/* Payment Header */}
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h4" gutterBottom align="center">
            Congratulations on Winning the Auction!
          </Typography>
          <Typography variant="h6" align="center" color="text.secondary">
            Complete your purchase of the {listing.car?.modelyear} {listing.car?.make} {listing.car?.model}
          </Typography>
        </Paper>

        {/* Stripe Elements Wrapper */}
        <Elements stripe={stripePromise}>
          <CheckoutForm 
            listing={listing}
            winningBid={winningBid}
          />
        </Elements>

        {/* Additional Info */}
        <Paper elevation={1} sx={{ p: 2, mt: 3, backgroundColor: '#f5f5f5' }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Test Payment:</strong> Use card number 4242 4242 4242 4242 with any future expiry date and CVC.
          </Typography>
        </Paper>
      </Box>
    </UserNavigation>
  );
}