const Visit = require('../models/Visit');

exports.bookVisit = async (req, res) => {
  try {
    const { propertyId, date } = req.body;
    
    // Prevent owner from booking visit for their own property
    const Property = require('../models/Property');
    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    
    if (property.ownerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot book a visit for your own property' });
    }

    // Check if visit already booked for same time (optional optimization)
    const existingVisit = await Visit.findOne({ 
      propertyId, 
      date: new Date(date),
      status: 'approved'
    });
    
    if (existingVisit) {
      return res.status(400).json({ message: 'Slot already booked' });
    }

    const visit = await Visit.create({
      userId: req.user._id,
      propertyId,
      date
    });
    res.status(201).json(visit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getVisits = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'owner') {
      // Find properties owned by this user
      const Property = require('../models/Property');
      const properties = await Property.find({ ownerId: req.user._id });
      const propertyIds = properties.map(p => p._id);
      query.propertyId = { $in: propertyIds };
    } else {
      query.userId = req.user._id;
    }

    const visits = await Visit.find(query)
      .populate('userId', 'name email mobile')
      .populate('propertyId', 'title address price');
    res.json(visits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateVisitStatus = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id);
    if (!visit) return res.status(404).json({ message: 'Visit not found' });

    // Only owner of the property can update status
    const Property = require('../models/Property');
    const property = await Property.findById(visit.propertyId);
    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    visit.status = req.body.status; // approved, rejected
    await visit.save();
    res.json(visit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
