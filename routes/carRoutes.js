import express from 'express';
import { createCar } from '../controllers/carController.js';
import Car from '../models/Car.js';
import Listing from '../models/Listing.js';

const router = express.Router();
router.post('/', createCar);

// Get all pending cars
router.get('/pending', async (req, res) => {
  try {
    const cars = await Car.find({ verificationStatus: 'pending' });
    console.log('Fetched cars:', cars);
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cars', error: err.message });
  }
});
// Get all rejected cars
router.get('/rejected', async (req, res) => {
  try {
    const cars = await Car.find({ verificationStatus: 'rejected' });
    console.log('Fetched cars:', cars);
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cars', error: err.message });
  }
});

// Approve a car: create a listing and remove the car
router.post('/:carId/approve', async (req, res) => {
  try {
    const car = await Car.findById(req.params.carId);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    // create new Listing from car document
    // Deduct 7 days from car.endDate
  
    //what happens if enddate has already passed? 
    const now = new Date();
    let endDate;
    if (!car.endDate || new Date(car.endDate) < now) {
    // If no endDate or endDate is in the past set to 7 days from now
    endDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else {
    endDate = new Date(car.endDate);
    }
    const startDate = now;
    const listing = new Listing({
      car: car._id,
      location: car.location,
      startDate: startDate,
      endDate: endDate,
      starting_bid: car.thresholdPrice,
      seller: car.userID,
      status: 'active',
      // Add other fields as needed
    });
    await listing.save();

    // Remove the car from the Car collection
    car.verificationStatus = 'verified';
    await car.save();

    res.json({ message: 'Car approved and added to listings', listing });
  } catch (err) {
    res.status(500).json({ message: 'Failed to approve car', error: err.message });
  }
});
// Disapprove a car: set verificationStatus to 'rejected'
router.post('/:carId/disapprove', async (req, res) => {
  try {
    const car = await Car.findById(req.params.carId);
    if (!car) return res.status(404).json({ message: 'Car not found' });

    car.verificationStatus = 'rejected';
    await car.save();
    res.json({ message: 'Car disapproved', car });
  } catch (err) {
    res.status(500).json({ message: 'Failed to disapprove car', error: err.message });
  }
});


export default router;
