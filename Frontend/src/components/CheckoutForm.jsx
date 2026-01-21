import { useState, useEffect } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { Box, Button, Typography, Paper, Alert } from '@mui/material';
import { useAuth } from '../components/features/user/AuthContext';
import { useNavigate } from 'react-router-dom'

const CARD_STYLE = {
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
      '::placeholder': { color: '#aab7c4' },
    },
    invalid: { color: '#9e2146' },
  },
};

export default function CheckoutForm({ listing, winningBid}) {
  const { user } = useAuth();
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [sellerStripeStatus, setSellerStripeStatus] = useState(null);
  const navigate = useNavigate();

    // Check seller's Stripe status on component mount
useEffect(() => {
  const checkSellerStripeStatus = async () => {
    // Better validation
    if (!listing?.seller?._id) {
      console.error('Missing seller information:', listing);
      setSellerStripeStatus({ 
        ready: false, 
        message: 'Seller information not available. Please try again.' 
      });
      return;
    }
    
    try {
      console.log('Checking seller:', listing.seller._id); // Debug log
      
      // Check if seller data is already populated
      if (listing.seller.stripeAccountId !== undefined) {
        // Seller data is already available
        if (!listing.seller.stripeAccountId) {
          setSellerStripeStatus({ ready: false, message: 'Seller has not connected to Stripe yet' });
          return;
        }
        
        // Check Stripe account status
        const statusRes = await fetch(`http://localhost:5001/api/stripe/account-status/${listing.seller.stripeAccountId}`, {
          method: 'GET',
          headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
        });
        const statusData = await statusRes.json();
        
        if (statusData.chargesEnabled && statusData.detailsSubmitted) {
          setSellerStripeStatus({ ready: true });
        } else {
          setSellerStripeStatus({ ready: false, message: 'Seller has not completed Stripe verification' });
        }
      } else {
        // Need to fetch seller data separately
        const sellerRes = await fetch(`http://localhost:5001/api/users/${listing.seller._id}`);
        
        if (!sellerRes.ok) {
          throw new Error(`Failed to fetch seller data: ${sellerRes.status}`);
        }
        
        const sellerData = await sellerRes.json();
        
        if (!sellerData.stripeAccountId) {
          setSellerStripeStatus({ ready: false, message: 'Seller has not connected to Stripe yet' });
          return;
        }

        // Check if the Stripe account is fully set up
        const statusRes = await fetch(`http://localhost:5001/api/stripe/account-status/${sellerData.stripeAccountId}`, {
          method: 'GET',
          headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
        });
        const statusData = await statusRes.json();
        
        if (statusData.chargesEnabled && statusData.detailsSubmitted) {
          setSellerStripeStatus({ ready: true });
        } else {
          setSellerStripeStatus({ ready: false, message: 'Seller has not completed Stripe verification' });
        }
      }
    } catch (err) {
      console.error('Error checking seller Stripe status:', err);
      setSellerStripeStatus({ 
        ready: false, 
        message: 'Unable to verify seller payment setup. Please try again later.' 
      });
    }
  };

  checkSellerStripeStatus();
}, [listing]);

    if (!listing || !winningBid || !user) {
      return (
        <Alert severity="error">
          Missing required payment information. Please try again.
        </Alert>
      );
    }

      // Show loading while checking seller status
  if (sellerStripeStatus === null) {
    return (
      <Box sx={{ maxWidth: 500, mx: 'auto', mt: 5 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography>Checking payment setup...</Typography>
        </Paper>
      </Box>
    );
  }

  // Show error if seller not ready
  if (!sellerStripeStatus.ready) {
    return (
      <Box sx={{ maxWidth: 500, mx: 'auto', mt: 5 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Payment Not Available
          </Alert>
          <Typography variant="h6" gutterBottom>
            Unable to Process Payment
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {sellerStripeStatus.message}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            The seller has to complete their payment setup before proceeding with the purchase.
          </Typography>
        </Paper>
      </Box>
    );
  }

  const handlePayment = async (e) => {
    e.preventDefault();
    
    if (!stripe || !elements) return;
    
    setLoading(true);
    setMessage('');

    try {
      // Create payment intent
      const res = await fetch('http://localhost:5001/api/stripe/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: winningBid.amount * 100, // Convert to cents
          currency: 'eur',
          listingId: listing._id,
          buyerId: user._id,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error);
      }
      
      const { clientSecret } = await res.json();

      // Confirm payment
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: user.name || user.email,
            email: user.email,
          },
        },
      });

      if (result.error) {
        setMessage(result.error.message);
      } else if (result.paymentIntent.status === 'succeeded') {
        console.log('Payment succeeded!'); // Add logging
        setMessage('Payment successful! The car is yours!');
        setPaymentSuccess(true);
        
        // Update listing payment status
      try {
        await fetch(`http://localhost:5001/api/listings/${listing._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            'payment.buyerConfirmed': true,
            'payment.status': 'captured',
            status: 'sold'
          })
        });
        console.log('Listing updated successfully');
      } catch (updateError) {
        console.error('Failed to update listing:', updateError);
        // Don't throw error here, payment still succeeded
      }

      } else {
      // Handle other payment statuses
      console.log('Payment status:', result.paymentIntent.status);
      setMessage(`Payment status: ${result.paymentIntent.status}`);
    }

  } catch (err) {
    setMessage('Payment failed: ' + err.message);
  } finally {
    setLoading(false);
  }
};
  if (paymentSuccess) {
    return (
      <Paper elevation={3} sx={{ p: 4, maxWidth: 500, mx: 'auto' }}>
        <Alert severity="success" sx={{ mb: 2 }}>
          Payment Successful!
        </Alert>
        <Typography variant="h6" gutterBottom>
          Congratulations! You've won the auction for {listing.car?.make} {listing.car?.model} ({listing.car?.modelyear})
        </Typography>
        <Typography variant="body2" sx={{ mb: 3 }}>
        Payment Amount: €{(winningBid.amount).toLocaleString()}
      </Typography>
        <Typography variant="body2" sx={{ mb: 3 }}>
          You'll receive confirmation details shortly.
        </Typography>
        
        {/* ✅ Add navigation buttons */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button 
            variant="contained" 
            onClick={() => navigate('/auction-history')}
          >
            Back to Auction History
          </Button>
          <Button 
            variant="outlined" 
            onClick={() => navigate('/')}
          >
            Go to Home
            </Button>
        </Box>
      </Paper>
    );
  }


  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Complete Your Purchase
        </Typography>

        <Typography variant="h6" sx={{ mb: 1 }}>
          {listing.car?.make} {listing.car?.model} ({listing.car?.modelyear})
        </Typography>
        
        <Typography variant="body1" sx={{ mb: 2 }}>
          Final Amount: €{winningBid.amount.toLocaleString()}
        </Typography>

        <form onSubmit={handlePayment}>
          <Box sx={{ border: '1px solid #ccc', borderRadius: 2, p: 2, mb: 2 }}>
            <CardElement options={CARD_STYLE} />
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={!stripe || loading}
            sx={{ mt: 2, py: 1.5 }}
          >
            {loading ? 'Processing...' : `Pay €${winningBid.amount.toLocaleString()}`}
          </Button>
        </form>

        {message && (
          <Alert 
            severity={paymentSuccess ? 'success' : 'error'} 
            sx={{ mt: 2 }}
          >
            {message}
          </Alert>
        )}
      </Paper>
    </Box>
  );
}