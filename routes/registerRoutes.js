import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';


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
    const existsEmail = await User.findOne({ email: email.toLowerCase() }); // Emails are always lowercase in the DB
    if (existsEmail) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const existUser = await User.findOne({ username });
    if (existUser) {
      return res.status(400).json({ error: "Username already taken"});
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

    //Create token
    const payload = { id: user._id, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '30min'
    });
    //Userinfo to return
    const userInfo = {
      id: user._id,
      email: user.email,
      username: user.username,
      verified: user.verified,
      first_name: user.first_name,
      last_name: user.last_name,
      isAdmin: user.isAdmin,
      profile_picture: user.profile_picture
    };


    res.status(201).json({ message: 'User registered successfully',token, user: userInfo });
  } catch (err) {
    console.error('Error during registration:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;