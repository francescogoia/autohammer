import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  stripe_account_id: { type: String },
  joinDate: { type: Date, default: Date.now }, // Automatisch aktuelles Datum beim Erstellen
  verified: { type: Boolean, default: false }, // Standardmäßig "false"
  listing_history: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }], // Array von Listing-Referenzen
  bidding_history: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bid' }], // Array von Bid-Referenzen
  profile_picture: { type: String }, // Pfad oder URL zum Bild (als String speichern)
  first_name: { type: String },
  last_name: { type: String }

});

const User = mongoose.model('User', userSchema);
export default User; 