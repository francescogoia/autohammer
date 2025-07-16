import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Card, 
  CardMedia, 
  CardContent, 
  Button, 
  Stack, 
  Chip, 
  Grid,
  Alert 
} from '@mui/material';
import UserNavigation from '../components/features/user/userNavigation';

export default function CarPreview() {
  const { carId } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        
        const res = await fetch(`http://localhost:5001/api/cars/${carId}`, { headers });
        if (!res.ok) throw new Error('Failed to fetch car details');
        
        const data = await res.json();
        setCar(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCar();
  }, [carId]);

  if (loading) return <Typography>Loading car details...</Typography>;
  if (error) return <Typography color="error">Error: {error}</Typography>;
  if (!car) return <Typography>Car not found</Typography>;

  return (
    <UserNavigation>
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
        {/* ✅ Header with status */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            {car.make} {car.model} ({car.modelyear})
          </Typography>
          <Chip 
            label={`Status: ${car.verificationStatus || 'Pending'}`} 
            color={car.verificationStatus === 'verified' ? 'success' : 'warning'} 
          />
        </Stack>

        {/* ✅ Admin notice */}
        <Alert severity="info" sx={{ mb: 3 }}>
          <strong>Admin Preview:</strong> This car is pending approval. 
          Use the approve/disapprove buttons in the Review Listings page.
        </Alert>

        <Grid container spacing={3}>
          {/* ✅ Images section */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardMedia
                component="img"
                height="400"
                image={car.exteriorImages?.[0] || 'https://placehold.co/800x400?text=No+Image'}
                alt={`${car.make} ${car.model}`}
              />
              <CardContent>
                <Typography variant="h6" gutterBottom>Description</Typography>
                <Typography variant="body2" color="text.secondary">
                  {car.description || 'No description provided'}
                </Typography>
                
                {/* ✅ Image gallery */}
                {car.exteriorImages?.length > 1 && (
                  <Box mt={2}>
                    <Typography variant="subtitle2" gutterBottom>Additional Images</Typography>
                    <Grid container spacing={1}>
                      {car.exteriorImages.slice(1, 5).map((img, index) => (
                        <Grid item xs={3} key={index}>
                          <img 
                            src={img} 
                            alt={`Car ${index + 2}`}
                            style={{ width: '100%', height: 80, objectFit: 'cover', borderRadius: 4 }}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* ✅ Car details section */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  Starting Price: €{car.thresholdPrice?.toLocaleString()}
                </Typography>
                
                <Stack spacing={2} mt={2}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Model Year</Typography>
                    <Typography variant="body1">{car.modelyear}</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Kilometers</Typography>
                    <Typography variant="body1">{car.kilometers?.toLocaleString()} km</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Power</Typography>
                    <Typography variant="body1">{car.power} PS</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Transmission</Typography>
                    <Typography variant="body1">{car.transmission}</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Fuel Type</Typography>
                    <Typography variant="body1">{car.fueltype}</Typography>
                  </Box>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">Seller</Typography>
                    <Typography variant="body1">
                      {car.userID?.username || car.userID?.email || 'Unknown'}
                    </Typography>
                  </Box>
                </Stack>

                {/* ✅ Actions */}
                <Stack spacing={2} mt={3}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => navigate('/review-listings')}
                  >
                    Back to Review Listings
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </UserNavigation>
  );
}