// routes/loginRoutes.js
import express from 'express';
import User from '../models/User.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email, password }); // ❗ Direktvergleich

    if (!user) {
      return res.status(401).json({ error: 'Falsche E-Mail oder Passwort' });
    }

    res.json({ message: '✅ Login erfolgreich' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Serverfehler' });
  }
});

export default router;
