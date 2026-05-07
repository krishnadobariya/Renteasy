const express = require('express');
const { register, login, getUserById, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/user/:id', getUserById);
router.put('/profile', protect, updateProfile);

module.exports = router;
