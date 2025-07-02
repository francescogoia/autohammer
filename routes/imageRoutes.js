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
    // Check if a type was provided in the request body and direct img either in profile or car folder
    const isProfile = req.body.type === 'profile';
    return {
      folder: isProfile ? 'profile-pictures': 'car-images', 
      allowed_formats: ['jpg', 'jpeg', 'png'],
    };
  },
});
//Backend part to check for file type before uploading
const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, JPEG and PNG are allowed.'));
    }
  }
});
// POST /api/upload
router.post('/', (req, res) => {
  upload.single('image')(req, res, function (err) {
    if (err) {
      // Multer or Cloudinary error
      console.error('[UPLOAD] Error:', err);
      return res.status(400).json({ message: err.message || 'Upload failed' });
    }
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({ url: req.file.path });
  });
});

export default router;