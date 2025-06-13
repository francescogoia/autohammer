// src/UserInfo.jsx
import { useEffect, useState } from 'react';

function UserInfo() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Kein Token gefunden. Bitte einloggen.');
      return;
    }

    fetch('http://localhost:5001/api/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
        } else {
          setError(data.error || 'Unbekannter Fehler');
        }
      })
      .catch(() => {
        setError('Serverfehler bei der Anfrage');
      });
  }, []);

  if (error) return <p>❌ {error}</p>;
  if (!user) return <p>🔄 Lade Benutzerdaten...</p>;

  return (
    <div style={{ padding: '1rem', border: '1px solid #ccc', margin: '2rem' }}>
      <h2>👤 Benutzerinfo</h2>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Username:</strong> {user.username}</p>
      <p><strong>Verifiziert:</strong> {user.verified ? 'Ja' : 'Nein'}</p>
    </div>
  );
}

export default UserInfo;
