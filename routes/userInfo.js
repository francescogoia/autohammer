import express from 'express';
import { checkAuthentication } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/me', checkAuthentication, (req, res) => {
  res.json({ message: 'Access granted', user: req.user });
});

export default router;