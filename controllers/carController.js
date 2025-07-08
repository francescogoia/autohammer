import Car from '../models/Car.js';
import fetch from 'node-fetch';


// Function to get geocode location from postal code and city
async function geocodeLocation(city, postalCode, country = 'Germany') {
  const query = encodeURIComponent(`${postalCode} ${city} ${country}`);
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'autohammer/1.0 (you@tum.de)' }
  });
  const data = await res.json();
  if (data && data.length > 0) {
    return {
      latitude: parseFloat(data[0].lat),
      longitude: parseFloat(data[0].lon)
    };
  }
  return null;
}

export async function createCar(req, res) {
    try {
        const { city, postalCode, country } = req.body.location || {};
        let coordinates = null;
        if (city && postalCode) {
            coordinates = await geocodeLocation(city, postalCode, country);
        }
        const car = new Car({
            ...req.body,
            location: {
                ...req.body.location,
                coordinates
            }
        });
        await car.save();
        res.status(201).json({ message: 'Car listing created successfully', car });
    } catch (error) {
        console.error('Error creating car listing:', error);
        res.status(500).json({ message: 'Failed to create car listing', error: error.message });
    }
}