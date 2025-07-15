import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = express.Router();

router.post('/register', async (req, res) => { // test here if you need all fields
  const {
    email,
    password,
    username,
    first_name,
    last_name,
    profile_picture,        
    stripe_account_id, //dont use it for now
    verified, //not used
    location,
    
  } = req.body;

  try {
    // check mandatory fields
    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Email, password and username are required' });
    }
    if (!location.city ||
  !location.postalCode ||
  !location.country){
      return res.status(400).json({ error: 'Location required' });
    }

    const { city, postalCode, country } = location;


    // Check email, maybe also username
    const exists = await User.findOne({ email: email.toLowerCase() }); // Emails are always lowercase in the DB
    if (exists) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10); // Hashing happens here

    // Create user
    const user = new User({
      email: email.toLowerCase(), // email always lower case
      password: hashedPassword,
      username,
      first_name,
      last_name,
      profile_picture,
      stripe_account_id,
      verified,
      location: {
      city,
      postalCode,
      country}
    });

    await user.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Error during registration:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;