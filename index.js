//basic Index file for backend in this stage it is merely for debugging purposes
import mongoose from 'mongoose';
import listingRoutes from './routes/listingRoutes.js';
import express from 'express';

const app = express();
const PORT = process.env.PORT || 5001;

app.use('/api/listings', listingRoutes);

mongoose.connect(process.env["Mongo_URI"])
    .then(() => {
        app.get('/', (req, res) => {
            res.send('Hello from backend!');
        });
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
