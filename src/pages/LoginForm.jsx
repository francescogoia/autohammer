import { useState } from 'react';
import { Link } from 'react-router-dom';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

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
console.log(res);
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token); //HIER WIrd der Token gespeichert
        localStorage.setItem('user', JSON.stringify(data.user));
        setMessage('✅ Login erfolgreich');
        // Optional: Token speichern oder Weiterleitung
        // localStorage.setItem('token', data.token);
      } else {
        setMessage(`❌ Fehler: ${data.error}`);
      }
      // eslint-disable-next-line no-unused-vars
    } catch (err) {
        // avoid client side information leak
      setMessage('❌ Serverfehler – bitte später versuchen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto', textAlign: 'center' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome Back</h2>
      <p style={{ color: '#666', marginBottom: '2rem' }}>Please log in to continue</p>

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
          <label>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#f4f6fa',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
        </div>

        <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#f4f6fa',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '0.75rem',
            backgroundColor: loading ? '#ccc' : 'red',
            color: 'white',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Wird gesendet...' : 'Log In'}
        </button>
      </form>

      {message && <p style={{ marginTop: '1rem' }}>{message}</p>}

      <p style={{ marginTop: '1.5rem' }}>
        Noch kein Konto?{' '}
        <Link 
          to="/register" 
          style={{ 
            color: '#007bff', 
            textDecoration: 'underline' 
          }}
        >
          Registrieren
        </Link>
      </p>
    </div>
  );
}

export default LoginForm;
