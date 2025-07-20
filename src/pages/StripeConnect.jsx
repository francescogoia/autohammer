import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Paper, Alert } from '@mui/material';
import { useAuth } from '../components/features/user/AuthContext.jsx';
import {useSearchParams} from 'react-router-dom';
import UserNavigation from '../components/features/user/userNavigation.jsx';

export default function StripeConnect({ onComplete }) {
  const { isAuthenticated, user, authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [accountStatus, setAccountStatus] = useState(null);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();

  // Check for success/refresh parameters
  const isSuccess = searchParams.get('success') === 'true';
  const isRefresh = searchParams.get('refresh') === 'true';



  useEffect(() => {
    if (user?.stripeAccountId) {
      checkAccountStatus();
    }
  }, [user]);

  const checkAccountStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/stripe/account-status/${user.stripeAccountId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
      const status = await res.json();
      setAccountStatus(status);
    } catch (err) {
      console.error('Error checking account status:', err);
    }
  };

  const handleConnectToStripe = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5001/api/stripe/create-connect-account', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          sellerId: user._id,
          email: user.email,
        refreshUrl: `${window.location.origin}/stripe-connect?refresh=true`,
        returnUrl: `${window.location.origin}/stripe-connect?success=true`
        })
      });

      if (!res.ok) {
        throw new Error('Failed to create Stripe account');
      }

      const { onboardingUrl } = await res.json();
      
      // Redirect to Stripe onboarding
      window.location.href = onboardingUrl;
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

    if (isSuccess) {
    return (
      <UserNavigation>
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Alert severity="success" sx={{ mb: 2 }}>
            Welcome back! Checking your Stripe account status...
          </Alert>
          {/* The useEffect will check the account status */}
          <Typography variant="body2" color="text.secondary">
            Please wait while we verify your account.
          </Typography>
          <Button
            variant="contained"
            onClick={checkAccountStatus}
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? 'Checking...' : 'Check Account Status'}
          </Button>
          {accountStatus && (
            <Box mt={2}>
              <Typography variant="body2" color="text.secondary">
                Account Status: {accountStatus.chargesEnabled ? 'Ready to receive payments!' : 'Pending setup'}
              </Typography>
            </Box>
          )}
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
          <Button
            variant="outlined"
            onClick={() => window.location.href = '/'}
            sx={{ mt: 2 }}
          >
            Go to Home
          </Button>
          {onComplete && (
            <Button
              variant="contained"
              onClick={onComplete}
              sx={{ mt: 2, ml: 2 }}
            >
              Continue
            </Button>
          )}
        </Paper>
      </UserNavigation>
    );
  }

  if (isRefresh) {
    return (
      <UserNavigation>
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Alert severity="info" sx={{ mb: 2 }}>
            Setup was interrupted. You can continue where you left off.
          </Alert>
          <Button
            variant="contained"
            onClick={handleConnectToStripe}
            disabled={loading}
          >
            Continue Stripe Setup
          </Button>
        </Paper>
      </UserNavigation>
    );
  }

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <UserNavigation>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <Typography>Loading...</Typography>
        </Box>
      </UserNavigation>
    );
  }
    // Check if user is logged in
  if (!isAuthenticated) {
    return (
      <UserNavigation>
        <Paper elevation={2} sx={{ p: 3, m: 3 }}>
          <Typography variant="h5" gutterBottom>Please log in to access this page</Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>You need to be logged in to view this content.</Typography>
          <Button
            variant="contained"
            href="/login"
            sx={{ mt: 2, bgcolor: 'company.main' }}
          >
            Go to Login
          </Button>
        </Paper>
    </UserNavigation>
    );
  }

  if (accountStatus?.chargesEnabled && accountStatus?.detailsSubmitted) {
    return (
      <UserNavigation>
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Alert severity="success">
            Your Stripe account is set up and ready to receive payments!
          </Alert>
        </Paper>
      </UserNavigation>
    );
  }

  return (
    <UserNavigation>
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Connect to Stripe to Receive Payments
        </Typography>
        
        {!user?.stripeAccountId ? (
          <>
            <Alert severity="warning" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Important:</strong> You must complete Stripe setup before submitting cars for approval. 
                Cars submitted without Stripe will not be approved.
              </Typography>
            </Alert>
            <Button
              variant="contained"
              onClick={handleConnectToStripe}
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? 'Setting up...' : 'Connect with Stripe'}
            </Button>
          </>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Complete your Stripe account setup to start receiving payments.
            </Typography>
            <Button
              variant="contained"
              onClick={handleConnectToStripe}
              disabled={loading}
            >
              Complete Stripe Setup
            </Button>
          </>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>
    </UserNavigation>
  );
}