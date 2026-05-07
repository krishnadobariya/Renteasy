const express = require('express');
const { bookVisit, getVisits, updateVisitStatus } = require('../controllers/visitController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .post(protect, bookVisit)
  .get(protect, getVisits);

router.put('/:id', protect, updateVisitStatus);

module.exports = router;
