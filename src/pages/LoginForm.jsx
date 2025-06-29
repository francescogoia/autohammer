import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
  Link,
  Alert,
  Paper
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useAuth } from '../components/features/user/AuthContext'; // ✅ Pfad ggf. anpassen

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth(); // ✅ aus dem Context
  const navigate = useNavigate(); // ✅ für Weiterleitung

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('http://localhost:5001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok) {
        login(data.token, data.user); // ✅ zentrale Login-Funktion
        navigate('/'); // ✅ weiter zur Startseite
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('Server error – please try again later');
    } finally {
      setLoading(false);
    }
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
        Welcome Back
      </Typography>
      <Typography variant="subtitle" sx={{ mb: 3 }}>
        Please log in to continue
      </Typography>

      <Box component="form" onSubmit={handleLogin} noValidate>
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
          autoComplete="current-password"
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
          {loading ? <CircularProgress size={24} /> : 'LOGIN'}
        </Button>
      </Box>

      {message && (
        <Alert severity={message.startsWith('✅') ? 'success' : 'error'} sx={{ mt: 2 }}>
          {message}
        </Alert>
      )}

      <Typography sx={{ mt: 3 }}>
        No account yet?{' '}
        <Link component={RouterLink} to="/register" underline="hover">
          Register
        </Link>
      </Typography>
    </Box>
  );
}

export default LoginForm;
