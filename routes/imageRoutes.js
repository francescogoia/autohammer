import express from 'express';
// multer is nodejs/express standard middleware for handling file uploads
import multer from 'multer';
import cloudinary from '../config/cloudinary.js';
import pkg from 'multer-storage-cloudinary';
const { CloudinaryStorage } = pkg;

const router = express.Router();

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    // Check if a field (e.g. 'type') was sent in the form
    const isProfile = req.body.type === 'profile';

    return {
      folder: isProfile ? 'profile-pictures' : 'car-images', 
      allowed_formats: ['jpg', 'jpeg', 'png'],
    };
  },
});
const upload = multer({ storage });

// POST /api/upload
router.post('/', upload.single('image'), (req, res) => {
  if (!req.file || !req.file.path) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  res.json({ url: req.file.path });
});

export default router;