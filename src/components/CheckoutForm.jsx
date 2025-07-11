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

export default function StripeCheckout() {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  
  const handleTestBid = async () => {
  setLoading(true);
  setMessage('');


  //We need to change this to use the actual buyer ID from the Bid

  try {
    const res = await fetch('http://localhost:5001/api/payment/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 150000,
        currency: 'eur',
        listingId: '686ed2772c39fd999a1e36f7', //For now we do it manually
        buyerId: '68585b321974177932ae02c2',  //Need to be replaced with actual buyer ID from Bid
      }),
    });

    console.log('Raw response:', res);

    if (!res.ok) {
      const errorData = await res.json();
      console.error('Backend error:', errorData);
      setMessage('Server error: ' + errorData.error);
      setLoading(false);
      return;
    }

    const { clientSecret } = await res.json();

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement),
      },
    });

    if (result.error) {
      setMessage(result.error.message);
    } else if (result.paymentIntent.status === 'requires_capture') {
      setMessage('Payment authorized – not yet captured.');
    } else {
      setMessage(`Payment status: ${result.paymentIntent.status}`);
    }
  } catch (err) {
    setMessage('Something went wrong.');
    console.error(err);
  }

  setLoading(false);
};


  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
       

        <form onSubmit={handleTestBid}>
          <Box sx={{ border: '1px solid #ccc', borderRadius: 2, p: 2, mb: 2 }}>
            <CardElement options={CARD_STYLE} />
          </Box>

          
          <Button
  variant="outlined"
  color="secondary"
  onClick={handleTestBid}
  sx={{ mt: 2 }}
>
  Test Bid
</Button>
        </form>

        {message && (
          <Typography color="success.main" mt={2}>
            {message}
          </Typography>
        )}
      </Paper>
    
    </Box>
  );
}
