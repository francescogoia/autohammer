import { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  Paper
} from '@mui/material';
import { alpha } from '@mui/material/styles';


/*Add username field, use the same style as email  */



function RegisterForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const res = await fetch('http://localhost:5001/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      setMessage('Registration successful!');
      setEmail('');
      setPassword('');
    } else {
      setMessage(`Error: ${data.error}`);
    }
    setLoading(false);
  };

  return (
    <Box
      component={Paper}
      elevation={3}
      sx={{
        maxWidth: 400,
        mx: 'auto',
        my: '5rem',
        mt: 8,
        p: 4,
        textAlign: 'center'
      }}
    >
      <Typography variant="title" gutterBottom>
        Create Account
      </Typography>
      <Typography variant="subtitle" sx={{ mb: 3 }}>
        Register a new user
      </Typography>

      <Box component="form" onSubmit={handleRegister} noValidate>
        <TextField
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          fullWidth
          margin="normal"
          autoComplete="email"
        />
        <TextField
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          fullWidth
          margin="normal"
        />
        <Button
          type="submit"
          variant="contained"
          color="company"
          fullWidth
          disabled={loading}
          sx={{
            mt: 2,
            mb: 1,
            py: 1.5,
            fontWeight: 'bold',
            color: '#fff',
            '&:hover': {
              bgcolor: (theme) => alpha(theme.palette.company.main, 0.85),
            },
          }}
        >
          REGISTER
        </Button>
      </Box>

      {message && (
        <Alert
          severity={message.startsWith('Registration successful') ? 'success' : 'error'}
          sx={{ mt: 2 }}
        >
          {message}
        </Alert>
      )}
    </Box>
  );
}

export default RegisterForm;
