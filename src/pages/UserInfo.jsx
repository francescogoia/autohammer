// src/UserInfo.jsx
import { useEffect, useState } from 'react';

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
    <div style={{ padding: '1rem', border: '1px solid #ccc', margin: '2rem' }}>
      <h2>👤 User Info</h2>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Username:</strong> {user.username}</p>
      <p><strong>Verified:</strong> {user.verified ? 'Yes' : 'No'}</p>
    </div>
  );
}

export default UserInfo;
