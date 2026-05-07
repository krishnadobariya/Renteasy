const Wishlist = require('../models/Wishlist');

exports.addToWishlist = async (req, res) => {
  try {
    const { propertyId } = req.body;
    const exists = await Wishlist.findOne({ userId: req.user._id, propertyId });
    if (exists) return res.status(400).json({ message: 'Already in wishlist' });

    const wishlist = await Wishlist.create({ userId: req.user._id, propertyId });
    res.status(201).json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ userId: req.user._id }).populate('propertyId');
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.removeFromWishlist = async (req, res) => {
  try {
    await Wishlist.findOneAndDelete({ userId: req.user._id, propertyId: req.params.id });
    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
