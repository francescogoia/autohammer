import Car from '../models/Car.js';

export async function createCar(req, res) {
    try {
        const car = new Car(req.body);
        await car.save();
        res.status(201).json({ message: 'Car listing created successfully', car });
    } catch (error) {
        console.error('Error creating car listing:', error);
        res.status(500).json({ message: 'Failed to create car listing', error: error.message });
    }
}