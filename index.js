//basic Index file for backend in this stage it is merely for debugging purposes
import mongoose from 'mongoose';
import listingRoutes from './routes/listingRoutes.js';
import loginRoutes from './routes/loginRoutes.js';
import registerRoutes from './routes/registerRoutes.js';
import userInfo from './routes/userInfo.js';
import express from 'express';
import cors from 'cors';
import carRoutes from './routes/carRoutes.js'; 
//import dotenv from 'dotenv';
import imageRoutes from './routes/imageRoutes.js';
//Payment
import paymentRoutes from './routes/payment.js';
// Stripe Connect
import stripeConnectRoutes from './routes/stripeConnectRoutes.js'
// User Information (Stripe)
import userRoutes from './routes/userRoutes.js';
// Postal Code/Geocoding
import postalCodeRoutes from './routes/postalCodeRoutes.js';

//dotenv.config();
const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.use('/api/listings', listingRoutes);
app.use('/api/active', listingRoutes);
app.use('/api', loginRoutes);
app.use('/api', registerRoutes);
app.use('/api', userInfo);
app.use('/api/cars', carRoutes);
app.use('/api/upload', imageRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/stripe', stripeConnectRoutes)
app.use('/api/users', userRoutes);
app.use('/api/geocode', postalCodeRoutes);
mongoose.connect(process.env.MONGO_URI)

    .then(() => {
        app.get('/', (req, res) => {
            res.send('Hello from backend!');
        });
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Database connection error:', error);
    });
