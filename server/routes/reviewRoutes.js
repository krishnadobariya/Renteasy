const express = require('express');
const { addReview, getPropertyReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', protect, addReview);
router.get('/:propertyId', getPropertyReviews);

module.exports = router;
