import express from 'express';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    //1. check
    const user = await User.findOne({ email: email.toLowerCase() }); // Lookup if email exists
    
    if (!user) {
      return res.status(401).json({ error: 'Your provided E-Mail does not exist please register!' });
    }
    //2. check
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Wrong E-Mail or Password - Check2' });
    }
 // 3. JWT generate
    const payload = { id: user._id, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '30min'
    });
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

    // 4. Send answer with token and user info
    res.json({ message: 'Login successful', token, user: userInfo });
  } catch (err) {
    console.error('Login-Error:', err);
    res.status(500).json({ error: 'Servererror' });
  }
});


export default router;
