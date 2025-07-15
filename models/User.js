import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  stripe_account_id: { type: String },
  joinDate: { type: Date, default: Date.now }, // Automatically set current date on creation
  verified: { type: Boolean, default: false }, // Default is "false"
  listing_history: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }], // Array of Listing references
  bidding_history: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bid' }], // Array of Bid references
  profile_picture: { type: String }, // Path or URL to image (stored as string)
  first_name: { type: String },
  last_name: { type: String },
  location: {
    city: { type: String, required: false, default: 'Garching' }, // Default city
    postalCode: { type: String, required: false, default: '85748' }, // Default postal code
    country: { type: String, required: false, default: 'Germany' } // Default to Germany
  },
  isAdmin: { type: Boolean, default: false }, // only set to true manually,
  stripeAccountId: {
    type: String,
    required: false, // Not required for all users,
    default: null
  },
  stripeOnboardingComplete: {
    type: Boolean,
    default: false
  },
});

const User = mongoose.model('User', userSchema);
export default User; 