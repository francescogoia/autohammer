import React, { useState } from 'react';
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

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission behavior no restart of the page
    setLoading(true);
    setMessage('');

    const res = await fetch('http://localhost:5001/api/payment/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
    amount: 150000,           // e.g. €1,500.00 in cents
    currency: 'eur',
    listingId: '68654c229e89e9c7b91e5f3',
    buyerId: '68585b321974177932ae02c2'   }),
    });

    const { clientSecret } = await res.json();

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: elements.getElement(CardElement) },
    });

    if (result.error) {
  setMessage(result.error.message);
} else {
  if (result.paymentIntent.status === 'requires_capture') {
    setMessage('Payment authorized but not yet captured');
    // You can store result.paymentIntent.id here for later capture
  } else if (result.paymentIntent.status === 'succeeded') {
    setMessage('Payment completed');
  } else {
    setMessage(`Payment status: ${result.paymentIntent.status}`);
  }
}

    setLoading(false);
  };

  const handleTestBid = async () => {
  setLoading(true);
  setMessage('');

  try {
    const res = await fetch('http://localhost:5001/api/payment/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 150000,
        currency: 'eur',
        listingId: '68654c269e89e9c7b91e5fb4',
        buyerId: '68585b321974177932ae02c2',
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

// Confirm the deal: Buyer or Seller confirms
const handleConfirm = async (role) => {
  setLoading(true);
  setMessage('');

  // Replace these with actual values or props/context if needed
  const listingId = '68654c269e89e9c7b91e5fb4';
  const buyerId = '68585b321974177932ae02c2'; //Buyer needs to match the one used in create-payment-intent
  const sellerId = '6851d973ceb1bf2a2a1a79bd';

  const userId = role === 'buyer' ? buyerId : sellerId;

  try {
    const res = await fetch('http://localhost:5001/api/payment/confirm-deal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId, userId }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(data);
      setMessage('Error: ' + data.error);
    } if (data.paymentStatus === 'captured') {
    setMessage(` ${role} confirmed —  Deal completed! Payment captured successfully.`);
  } else {
    setMessage(` ${role} confirmed — waiting for the other party to confirm.`);
  }
  } catch (err) {
    console.error(err);
    setMessage('Something went wrong.');
  }

  setLoading(false);
};


  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>
          Pay
        </Typography>

        <form onSubmit={handleSubmit}>
          <Box sx={{ border: '1px solid #ccc', borderRadius: 2, p: 2, mb: 2 }}>
            <CardElement options={CARD_STYLE} />
          </Box>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={!stripe || loading}
            fullWidth
          >
            {loading ? <CircularProgress size={24} /> : 'Pay Now'}
          </Button>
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
      <Button
  variant="outlined"
  color="success"
  sx={{ mt: 2, mr: 1 }}
  onClick={() => handleConfirm('buyer')}
>
  Buyer accepts
</Button>

<Button
  variant="outlined"
  color="info"
  sx={{ mt: 2 }}
  onClick={() => handleConfirm('seller')}
>
  Seller accepts
</Button>
    </Box>
  );
}
