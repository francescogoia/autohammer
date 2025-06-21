import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Alert, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { alpha } from '@mui/material/styles';

function ListingWizard() {
  //this listing scheme includes all fields needed for a listing
  const [formData, setFormData] = useState({  
    title: '',
    description: '',
    make: '',
    model: '',
    kilometers: '',
    modelyear: '',
    transmission: 'manual',
    fueltype: 'petrol',
    power: '',
    options: [],
    maintenanceHistory: [],
    issuesAndWear: [],
    exteriorImages: [],
    interiorImages: [],
    serviceDocuments: [],
    mechanicalImages: [],
    otherImages: [],
    thresholdPrice: '',
    endDate: '',
    userID: ''
  });
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(() => {
    const localUser = localStorage.getItem('user');
    return localUser ? JSON.parse(localUser) : null;
  });
  //load user date from localStorage

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!user) {
      setMessage('You must be logged in to create a listing.');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const payload = { ...formData, userID: user._id, verififactionStatus: 'pending' }; 
      const response = await fetch('http://localhost:5001/api/cars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })

        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok) {
        setMessage('Car listing submitted successfully!');
        setFormData({
          title: '',
          description: '',
          make: '',
          model: '',
          kilometers: '',
          modelyear: '',
          transmission: 'manual',
          fueltype: 'petrol',
          power: '',
          options: [],
          maintenanceHistory: [],
          issuesAndWear: [],
          exteriorImages: [],
          interiorImages: [],
          serviceDocuments: [],
          mechanicalImages: [],
          otherImages: [],
          thresholdPrice: '',
          endDate: '',
          userID: '',
          verififactionStatus: 'pending'
        });
      } else {
        setMessage(`Error: ${data.message}`);
      }
    } catch (error) {
      console.error('Error creating car listing:', error);
      setMessage('Failed to create car listing');
    }
  };
  if (!user || !user.email) {
    return (
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h1>Please log in to create a car listing.</h1>
      </div>
    );
  }
  return (
    <>
      <h1 style={{ textAlign: 'center', marginTop: '2rem' }}>
        Hi from the ListingWizard! More things to come soon! Like this!
      </h1>

      
      <div>
        <h2 style={{ textAlign: 'center' }}>Create a Car Listing</h2>
        <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TextField
              name="title"
              label="Title"
              value={formData.title}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              required
              multiline
              rows={3}
              fullWidth
            />
            <TextField
              name="make"
              label="Make"
              value={formData.make}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="model"
              label="Model"
              value={formData.model}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="kilometers"
              label="Kilometers"
              type="number"
              value={formData.kilometers}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="modelyear"
              label="Model Year"
              type="number"
              value={formData.modelyear}
              onChange={handleChange}
              required
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="transmission-label">Transmission</InputLabel>
              <Select
                labelId="transmission-label"
                name="transmission"
                value={formData.transmission}
                label="Transmission"
                onChange={handleChange}
              >
                <MenuItem value="manual">Manual</MenuItem>
                <MenuItem value="automatic">Automatic</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel id="fueltype-label">Fuel Type</InputLabel>
              <Select
                labelId="fueltype-label"
                name="fueltype"
                value={formData.fueltype}
                label="Fuel Type"
                onChange={handleChange}
              >
                <MenuItem value="petrol">Petrol</MenuItem>
                <MenuItem value="diesel">Diesel</MenuItem>
                <MenuItem value="electric">Electric</MenuItem>
                <MenuItem value="hybrid">Hybrid</MenuItem>
              </Select>
            </FormControl>
            <TextField
              name="power"
              label="Power (in HP)"
              type="number"
              value={formData.power}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="thresholdPrice"
              label="Threshold Price"
              type="number"
              value={formData.thresholdPrice}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="endDate"
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={handleChange}
              required
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <Button
              type="submit"
              variant="contained"
              color="company"
              sx={{ mt: 2, mb: 1, py: 1.5, fontWeight: 'bold', color: '#fff', 
              '&:hover': {bgcolor: (theme) => alpha(theme.palette.company.main, 0.85),}, 
            }}>
              Submit Listing
            </Button>
            {message && <Alert severity={message.startsWith('Error') ? 'error' : 'success'}>{message}</Alert>}
          </div>
        </form>
      </div>
    </>
  );
}
export default ListingWizard;