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



const initialState = {
  first_name: '',
  last_name: '',
  username: '',
  email: '',
  password: ''
};

function RegisterForm() {
  const [formData, setFormData] = useState(initialState);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage(null);
   
    try {
      const response = await fetch('http://localhost:5001/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: '✅ Registration successful!' });
        setFormData(initialState);
      } else {
        setMessage({ type: 'error', text: `❌ Error: ${data.error || 'Unknown error'}` });
      }
      // eslint-disable-next-line no-unused-vars
    } catch (err) {
      // avoid client side information leak
      setMessage({ type: 'error', text: '❌ Server error – please try again later' });
    }
    setLoading(false);
  };

  return (
    <main style={styles.container}>
      <h1 style={styles.title}>Register for free</h1>

      <form onSubmit={handleRegister} noValidate>
        <div style={styles.row}>
          <InputField
            label="First Name"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
          />
          <InputField
            label="Last Name"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
          />
        </div>

        <InputField
          label="Username"
          name="username"
          value={formData.username}
          onChange={handleChange}
        />

        <InputField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
        />

        <InputField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
        />

        <button type="submit" style={styles.button}>
          Register
        </button>

        {message && (
          <p
            style={{
              marginTop: '1rem',
              color: message.type === 'success' ? 'green' : 'red',
              fontWeight: 500
            }}
          >
            {message.text}
          </p>
        )}
      </form>

      <p style={styles.footerText}>
        Already have an account?
      </p>
    </main>
  );
}

// 🔹 Reusable input component
function InputField({ label, name, value, onChange, type = 'text' }) {
  return (
    <div style={styles.inputContainer}>
      <label htmlFor={name} style={styles.label}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder="Placeholder"
        required
        style={styles.input}
      />
    </div>
  );
}

// 🎨 Style object
const styles = {
  container: {
    maxWidth: '460px',
    margin: '3rem auto',
    padding: '0 1rem',
    fontFamily: 'system-ui, sans-serif',
    textAlign: 'center'
  },
  title: {
    fontSize: '2.25rem',
    fontWeight: 600,
    marginBottom: '2rem'
  },
  row: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1rem'
  },
  inputContainer: {
    flex: 1,
    textAlign: 'left'
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: 500
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#f4f6fa',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem'
  },
  button: {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#e50914',
    color: '#fff',
    fontWeight: 'bold',
    fontSize: '1rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginTop: '0.5rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
  },
  footerText: {
    marginTop: '2rem',
    fontSize: '0.9rem',
    color: '#666'
  }
};

export default RegisterForm;
