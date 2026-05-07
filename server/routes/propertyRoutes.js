const express = require('express');
const { 
  createProperty, 
  getProperties, 
  getPropertyById, 
  getNearbyProperties, 
  updateProperty, 
  deleteProperty 
} = require('../controllers/propertyController');
const { protect, ownerOnly, optionalProtect } = require('../middleware/authMiddleware');
const upload = require('../utils/cloudinary');
const router = express.Router();

router.post('/upload', protect, ownerOnly, (req, res, next) => {
  upload.array('images', 10)(req, res, (err) => {
    if (err) {
      console.error('Multer/Cloudinary Error:', err);
      return res.status(400).json({ 
        message: 'Image upload failed', 
        error: err.message || err.toString() 
      });
    }
    next();
  });
}, (req, res) => {
  console.log('Files uploaded to Cloudinary:', req.files);
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'No files uploaded' });
  }
  const urls = req.files.map(file => file.path);
  res.json({ urls });
});

router.route('/')
  .post(protect, ownerOnly, createProperty)
  .get(getProperties);

router.get('/nearby', getNearbyProperties);

router.route('/:id')
  .get(optionalProtect, getPropertyById)
  .put(protect, ownerOnly, updateProperty)
  .delete(protect, ownerOnly, deleteProperty);

module.exports = router;
