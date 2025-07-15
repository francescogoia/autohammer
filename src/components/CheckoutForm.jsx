import { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { Box, Button, Typography, Paper, CircularProgress } from '@mui/material';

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

export default function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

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
      } else if (result.payment.status === 'succeeded') {
        setMessage('Payment successful! The car is yours!');
        setPaymentSuccess(true);
      }

      // TODO Update listing status to 'sold'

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
          Congratulations! You've won the auction.
        </Typography>
        <Typography variant="body2">
          You'll receive confirmation details shortly.
        </Typography>
      </Paper>
    );
  }
  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Complete Your Purchase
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