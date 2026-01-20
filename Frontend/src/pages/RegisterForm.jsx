import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {Box,Button,TextField,Typography,Link,Alert,Paper
} from '@mui/material';
import {alpha} from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/features/user/AuthContext';



/*Add username field, use the same style as email  */

const initialState = {
  first_name: '',
  last_name: '',
  username: '',
  email: '',
  password: '',
  location: {
    city: '',
    postalCode: '',
    country: ''
  }
};

function RegisterForm() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false); 
  const [formData, setFormData] = useState(initialState);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (['city', 'postalCode', 'country'].includes(name)) { //nested object
      setFormData(prev => ({...prev, location: {
        ...prev.location,
        [name]: value  }
    }));
  } else {
    setFormData(prev => ({ ...prev, [name]: value }));
  }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    if (formData.password.length < 6) {
      setMessage({ type: 'error', text:"Password must have at least 6 characters long"})
      setLoading(false);
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; //something@domain.extension
    if (!emailPattern.test(formData.email)) {
    setMessage({ type: 'error', text: 'Please enter a valid email address' });
    setLoading(false);
    return;
  }

   if (!isNaN(formData.location.city)) { //dont allow numbers
    setMessage({ type: 'error', text: 'City cannot be a number' });
    setLoading(false);
    return;
  }

  if (!isNaN(formData.location.country)) {//dont allow numbers
    setMessage({ type: 'error', text: 'Country cannot be a number' });
    setLoading(false);
    return;
  }


   
    try {
      const response = await fetch('http://localhost:5001/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok && data.token) {
        await login(data.token); 
        navigate('/');
        setMessage({ type: 'success', text: 'Registration successful!' });
        setFormData(initialState);
      } else {
        setMessage({ type: 'error', text: `Error: ${data.error || 'Unknown error'}` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error – please try again later' });
    }
    setLoading(false);    // had an error here in console
  };

  return (

        <Box
      component={Paper}
      elevation={3}
      sx={{
        width: '100%',
        maxWidth: 500,             
        mx: 'auto',
        my: '5rem',
        mt: 8,
        p:  4 , 
        textAlign: 'center'
      }}
    >
      <Typography variant="title" sx={{ mb: 3 }}>
        Register for free
      </Typography>
      <Box component="form" onSubmit={handleRegister} noValidate > {/* added noValidate, to make email check */}

        <Box display="flex" gap={2}>  {/* To get 2 next to each other */}
          <TextField
            label="First Name"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            margin="normal"
            sx={{ flex: 1 }}
          />
          <TextField
            label="Last Name"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            margin="normal"
            sx={{ flex: 1 }}
          />
          
            </Box>
                <TextField
          label="Username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          margin="normal"
          required
          fullWidth
        />
       
      
        <TextField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          margin="normal"
          fullWidth
          required
          />

        <TextField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          margin="normal"
          fullWidth
          required
          />
         

           <Box display="flex" gap={2}>
            <TextField
            label="Postal Code"
            name="postalCode"
            value={formData.location.postalCode}
            onChange={handleChange}
            margin="normal"
            required
          />
          <TextField
            label="City"
            name="city"
            value={formData.location.city}
            onChange={handleChange}
            margin="normal"
            required
          />
          
          <TextField
            label="Country"
            name="country"
            value={formData.location.country}
            onChange={handleChange}
            margin="normal"
            required
          />
          </Box>
        <Button
          type="submit"
          variant="contained"
          color="company"
          fullWidth
          sx={{ mt: 2, mb: 1, py: 1.5, fontWeight: 'bold', color: '#fff', '&:hover': {
            bgcolor: (theme) => alpha(theme.palette.company.main, 0.85), }, }}
          >
           {loading ? 'Registering...' : 'Register'}
        </Button>
        {message && (
          <Alert
            severity={message.type === 'success' ? 'success' : 'error'}
            sx={{ mt: 2, color: message.type === 'success' ? 'green' : 'red', fontWeight: 500 }}
          >
            {message.text}
          </Alert>
        )}
        <Typography sx={{ mt: 3 }}>
        Already have an account?{' '}
        <Link
          component={RouterLink}
          to="/login"
          underline="hover"
        >
          Login
        </Link>
      </Typography>
      </Box>

      </Box>
  );
}


export default RegisterForm;
