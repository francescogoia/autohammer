// Utility functions for car-related operations

export async function getMatchingCarIds(carFilter) {
    if (Object.keys(carFilter).length === 0) {
        return null; // No car filtering needed
    }
    
    const Car = (await import('../models/Car.js')).default;
    const matchingCars = await Car.find(carFilter).select('_id').lean();
    return matchingCars.map(car => car._id);
}