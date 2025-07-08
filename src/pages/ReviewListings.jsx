import UserNavigation from '../components/features/user/userNavigation';
import { Box, Typography, Button, Card, CardMedia, CardContent, Stack } from '@mui/material';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Snackbar, Alert } from '@mui/material';

export default function ReviewListings() {
  const user = JSON.parse(localStorage.getItem('user')) 
  const isAdmin = user && user.isAdmin ? user.isAdmin : false; // Check if user is admin
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approving, setApproving] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch('http://localhost:5001/api/cars/pending', { headers });
        if (!res.ok) throw new Error('Failed to fetch pending cars');
        const data = await res.json();
        setCars(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, []);

  // Approve handler
  const handleApprove = async (carId) => {
    setError('');
    setApproving(carId);
    try {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch(`http://localhost:5001/api/cars/${carId}/approve`, {
            method: 'POST',
            headers,
        });
        if (!res.ok) throw new Error('Failed to approve car');
        setSnackbar({ open: true, message: 'Car approved and published', severity: 'success' });
        // Remove the approved car from the list
        setCars((prev) => prev.filter((car) => car._id !== carId));
    } catch (err) {
        setError(err.message);
    } finally {
        setApproving(null);
    }
  };
const handleDisapprove = async (carId) => {
    setError('');
    setApproving(carId);
    try {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch(`http://localhost:5001/api/cars/${carId}/disapprove`, {
        method: 'POST',
        headers,
        });
        if (!res.ok) throw new Error('Failed to disapprove car');
        setSnackbar({ open: true, message: 'Car disapproved', severity: 'error' });
        // Remove the disapproved car from the list
        setCars((prev) => prev.filter((car) => car._id !== carId));
    } catch (err) {
        setError(err.message);
    } finally {
        setApproving(null);
    }
};


  return (
    <UserNavigation>
    <Box sx={{ padding: 2, backgroundColor: '#fff' }}>
        <Typography variant="h4" component="h3" gutterBottom>
            Review Auctions
        </Typography>
        <Typography variant="body1" color="textSecondary" component="p">
            Here you can see listings submitted by users that are yet to be reviewed.
        </Typography>
        <Typography variant="h6" component="h4" gutterBottom>
            Note:
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p">
            * If you approve a listing, it will be published and visible to all users.
        </Typography>
        <Typography variant="body2" color="textSecondary" component="p">
            * If you reject a listing, it will be removed from the system.
        </Typography>
         <Typography variant="body2" color="textSecondary" component="p">
            * If you have any questions or need assistance, please contact support.
        </Typography>
    </Box>
    <Box sx={{ padding: 2, backgroundColor: '#fff'}}>
        {loading && <Typography>Loading...</Typography>}
        {error && <Typography color="error">{error}</Typography>}
        {cars.length === 0 && !loading && (
            <Typography>No pending cars to review.</Typography>
        )}
        <Stack spacing={3} mt={2}>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
                </Snackbar>
            {cars.map((car) => (
            <Card key={car._id} sx={{ display: 'flex', flexDirection: 'row', p: 2 }}>
                <Box sx={{ width: 200, mr: 2 }}>
                <CardMedia
                    component="img"
                    height="140"
                    image={car.exteriorImages?.[0] || 'https://placehold.co/400x300?text=No+Image'}
                    alt={`${car.make} ${car.model}`}
                />
                </Box>
                <CardContent sx={{ flex: 1 }}>
                <Typography variant="h6">{car.make} {car.model} ({car.modelyear})</Typography>
                <Typography variant="body2" color="text.secondary">{car.description}</Typography>
                <Typography variant="body2">Kilometers: {car.kilometers}</Typography>
                <Typography variant="body2">Power: {car.power} PS</Typography>
                <Typography variant="body2">Transmission: {car.transmission}</Typography>
                <Typography variant="body2">Fuel: {car.fueltype}</Typography>
                <Typography variant="body2">Options: {car.options?.join(', ')}</Typography>
                <Stack direction="row" spacing={1} mt={1}>
                    {car.exteriorImages?.map((img, idx) => (
                    <img key={idx} src={img} alt="exterior" style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }} />
                    ))}
                </Stack>
                <Button
                    variant="contained"
                    color="success"
                    sx={{ mt: 2 }}
                    disabled={approving === car._id}
                    onClick={() => handleApprove(car._id)}
                    >
                    {approving === car._id ? 'Approving...' : 'Approve & Publish'}
                </Button>
                <Button
                    variant="contained"
                    color="error"
                    sx={{ mt: 2, ml: 2 }}
                    disabled={approving === car._id}
                    onClick={() => handleDisapprove(car._id)}
                    >
                    {approving === car._id ? 'Processing...' : 'Disapprove'}
                    </Button>
                </CardContent>
            </Card>
            ))}
        </Stack>
    </Box>
    
       
    
    </UserNavigation>
  );
}