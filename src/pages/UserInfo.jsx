// src/UserInfo.jsx
import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';

function UserInfo() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const localUser = localStorage.getItem('user');
    if (localUser && localUser !== 'undefined' && localUser !== '') {
      try {
        setUser(JSON.parse(localUser));
      } catch (e) {
        // If parsing fails, clear the corrupted value
        localStorage.removeItem('user');
        setUser(null);
    }
  }
    const token = localStorage.getItem('token');
    if (!token) {
      setError('No token found. Please log in.');
      return;
    }

    fetch('http://localhost:5001/api/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
        } else {
          setError(data.error || 'Unknown error');
        }
      })
      .catch(() => {
        setError('Server error during request');
      });
  }, []);

  if (error) return <p>❌ {error}</p>;
  if (!user) return <p>🔄 Loading user data...</p>;

  return (
    <Box sx={{ p: 3, border: '1px solid', borderColor: 'divider', m: 4, borderRadius: 2 }}>
      <Typography variant="h5" gutterBottom>
        👤 User Info
      </Typography>
      <Typography>
        <strong>Email:</strong> {user.email}
      </Typography>
      <Typography>
        <strong>Username:</strong> {user.username}
      </Typography>
      <Typography>
        <strong>Verified:</strong> {user.verified ? 'Yes' : 'No'}
      </Typography>
    </Box>
  );
}

export default UserInfo;
