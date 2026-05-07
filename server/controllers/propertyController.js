const Property = require('../models/Property');

exports.createProperty = async (req, res) => {
  try {
    const property = await Property.create({
      ...req.body,
      ownerId: req.user._id
    });
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProperties = async (req, res) => {
  try {
    const { propertyType, furnished, minPrice, maxPrice, bachelorAllowed, search } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }
    if (propertyType) query.propertyType = propertyType;
    if (furnished) query.furnished = furnished;
    if (bachelorAllowed) query['rules.bachelorAllowed'] = bachelorAllowed === 'true';
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const properties = await Property.find(query).populate('ownerId', 'name email mobile');
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('ownerId', 'name email mobile');
    if (!property) return res.status(404).json({ message: 'Property not found' });
    
    // Check if the current user is the owner
    const isOwner = req.user && property.ownerId._id.toString() === req.user._id.toString();
    
    if (!isOwner) {
      // Use findByIdAndUpdate with $inc for an atomic increment
      await Property.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
      // Update the local property object so the response reflects the increment
      property.views += 1;
    }

    const Visit = require('../models/Visit');
    const inquiryCount = await Visit.countDocuments({ propertyId: req.params.id });

    // Convert to plain object to add virtual property
    const propertyObj = property.toObject();
    propertyObj.inquiryCount = inquiryCount;

    res.json(propertyObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getNearbyProperties = async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query; // radius in km
    if (!lat || !lng) return res.status(400).json({ message: 'Lat and Lng are required' });

    const properties = await Property.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [Number(lng), Number(lat)] },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      }
    }).populate('ownerId', 'name email mobile');

    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedProperty = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await property.deleteOne();
    res.json({ message: 'Property removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
