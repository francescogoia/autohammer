import mongoose from "mongoose";
const maintenanceHistorySchema = new mongoose.Schema({
  date: { type: String, required: true },
  description: { type: String, required: true, minlength: 5, maxlength: 200 }
}, { _id: false });

const carSchema = new mongoose.Schema({
   title: {
      type: String,
      title: 'Title',
      description: 'A short title for your listing',
      required: true,
      minLength: 5,
      maxLength: 100
    },
    description: {
      type: String,
      title: 'Description',
      description: 'A detailed description of your listing',
      minLength: 20,
      maxLength: 1000
    },
    make: {
      type: String,
      title: 'Make',
      description: 'The make of your car (e.g. Audi, VW, BMW)',
      minLength: 2,
      maxLength: 50
    },
    model: {
      type: String,
      title: 'Model',
      description: 'The model of your car (e.g. A4, Focus, Meriva)',
      minLength: 2,
      maxLength: 50
    },
    kilometers: {
      type: Number,
      title: 'Kilometers Driven',
      description: 'The total kilometers driven by the car',
      minimum: 0,
      maximum: 10000000
    },
    modelyear: {
      type: Number,
      title: 'Model Year',
      description: 'The year the car model was manufactured',
      minimum: 1886,
      maximum: new Date().getFullYear() 
    },
    transmission: {
      type: String,
      title: 'Transmission',
      description: 'The transmission type of your car (e.g. petrol, diesel, electric)',
      enum: ['manual', 'automatic', 'other'],
      default: 'manual'
    },
    fueltype: {
      type: String,
      title: 'Fuel Type',
      description: 'The type of fuel your car uses (e.g. petrol, diesel, electric)',
      enum: ['petrol', 'diesel', 'electric', 'hybrid'],
      default: 'petrol'
    },
    power: {
      type: Number,
      title: 'Power (in HP)',
      description: 'The power of your car in horsepower',
      minimum: 0,
      maximum: 2000
    },
    //options like LED lights, sunroof, etc. that can be added as a list
    options: [{ 
      type: String, 
      minlength: 2, 
      maxlength: 50 
    }],
    maintenanceHistory: [maintenanceHistorySchema],
    issuesAndWear: [{ 
      type: String, 
      minlength: 5, 
      maxlength: 200
     }],
    exteriorImages: [{ type: String }],
    interiorImages: [{ type: String }],
    serviceDocuments: [{ type: String }],
    mechanicalImages: [{ type: String }],
    otherImages: [{ type: String }],
    thresholdPrice: {
      type: Number,
      title: 'Threshold Price',
      description: 'The minimum price the auction has to reach',
      minimum: 1,
      maximum: 1000000
    },
    endDate: {
      type: String,
      title: 'End Date',
      description: 'The date and time when the auction ends',
      format: 'date-time'
    },
    //Seller information
    userID: {
      type: String,
      required: true,
      title: 'User ID',
      description: 'The ID of the user listing the car',
      minLength: 1
    },
    verificationStatus: {
      type: String,
      title: 'Verification Status',
      description: 'The verification status of the listing',
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending'
    },
    location: {
      city: { type: String, required: false, default: 'Garching' },
      postalCode: { type: String, required: false, default: '85748'},
      country: { type: String, required: false, default: 'Germany' }
    }
  });

// Add text search index for fuzzy search capabilities
carSchema.index({
  title: 'text',
  description: 'text', 
  make: 'text',
  model: 'text',
  options: 'text',
  'location.city': 'text'
}, {
  weights: {
    title: 10,        // Highest weight for title matches
    make: 8,          // High weight for make matches  
    model: 8,         // High weight for model matches
    description: 5,   // Medium weight for description matches
    options: 3,       // Lower weight for options matches
    'location.city': 2 // Lowest weight for location matches
  },
  name: 'car_text_index'
});

export default mongoose.model('Car', carSchema);