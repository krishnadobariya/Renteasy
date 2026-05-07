const Review = require('../models/Review');
const Property = require('../models/Property');

exports.addReview = async (req, res) => {
  try {
    const { propertyId, rating, comment } = req.body;
    
    // Check if user already reviewed
    const existingReview = await Review.findOne({ propertyId, userId: req.user._id });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this property' });
    }

    const review = await Review.create({
      propertyId,
      userId: req.user._id,
      rating,
      comment
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPropertyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ propertyId: req.params.propertyId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
