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
    stripe_account_id,
    verified
  } = req.body;

  try {
    // check mandatory fields
    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Email, password and username are required' });
    }

    // Check email, maybe also username
    const exists = await User.findOne({ email: email.toLowerCase() }); // Emails are always lowercase, maybe remove it here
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
      verified
    });

    await user.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Error during registration:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;