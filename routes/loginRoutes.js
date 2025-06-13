// routes/loginRoutes.js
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
      return res.status(401).json({ error: 'Wrong E-Mail oder Passwort (Email nicht da)' });
    }
    //2. check
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Falsche E-Mail oder Passwort Check2' });
    }
 // 3. JWT generieren
    const payload = { id: user._id, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    });

    // 4. Antwort mit Token senden
    res.json({ message: '✅ Login erfolgreich', token });
  } catch (err) {
    console.error('Login-Fehler:', err);
    res.status(500).json({ error: 'Serverfehler' });
  }
});


export default router;
