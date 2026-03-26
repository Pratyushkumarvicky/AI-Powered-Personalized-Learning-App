const Poster = require('../models/Poster');

/**
 * Poster Controller - For dynamic dashboard carousels
 */

/* GET /api/posters/active */
exports.getActivePosters = async (req, res, next) => {
  try {
    const now = new Date();
    
    // Find active posters where (startDate doesn't exist OR is past) AND (endDate doesn't exist OR is future)
    const posters = await Poster.find({
      isActive: true,
      $and: [
        { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }] }
      ]
    }).sort({ priority: -1, createdAt: -1 });

    // Assuming if they fetched active posters, they are viewing them (impression)
    // We could increment views here, or in a separate batch background job.
    // For now, doing simple async increment without awaiting to not block response.
    if (posters.length > 0) {
      const ids = posters.map(p => p._id);
      Poster.updateMany({ _id: { $in: ids } }, { $inc: { views: 1 } }).catch(e => console.error("View tracking error", e));
    }

    res.json({ success: true, count: posters.length, data: posters });
  } catch (error) { next(error); }
};

/* POST /api/posters/:id/click */
exports.trackClick = async (req, res, next) => {
  try {
    const poster = await Poster.findByIdAndUpdate(
      req.params.id,
      { $inc: { clicks: 1 } },
      { new: true, select: 'clicks views' }
    );
    
    if (!poster) return res.status(404).json({ success: false, message: 'Poster not found' });
    
    res.json({ success: true, data: poster });
  } catch (error) { next(error); }
};

/* ================== ADMIN ROUTES ================== */

/* GET /api/posters */
exports.getAllPosters = async (req, res, next) => {
  try {
    const posters = await Poster.find().sort({ priority: -1, createdAt: -1 });
    res.json({ success: true, count: posters.length, data: posters });
  } catch (error) { next(error); }
};

/* POST /api/posters */
exports.createPoster = async (req, res, next) => {
  try {
    const posterData = { ...req.body };
    
    // Handle image upload if provided via multer
    if (req.file) {
      posterData.image = `/uploads/${req.file.filename}`;
    }

    // Default image if none provided (validation fallback)
    if (!posterData.image && !req.file) {
       return res.status(400).json({ success: false, message: 'Poster image is required.' });
    }

    const poster = await Poster.create(posterData);
    res.status(201).json({ success: true, data: poster });
  } catch (error) { next(error); }
};

/* PUT /api/posters/:id */
exports.updatePoster = async (req, res, next) => {
  try {
    const posterData = { ...req.body };
    
    // Handle image upload if provided via multer
    if (req.file) {
      posterData.image = `/uploads/${req.file.filename}`;
    }

    const poster = await Poster.findByIdAndUpdate(req.params.id, posterData, {
      new: true,
      runValidators: true
    });

    if (!poster) return res.status(404).json({ success: false, message: 'Poster not found' });

    res.json({ success: true, data: poster });
  } catch (error) { next(error); }
};

/* DELETE /api/posters/:id */
exports.deletePoster = async (req, res, next) => {
  try {
    const poster = await Poster.findByIdAndDelete(req.params.id);
    if (!poster) return res.status(404).json({ success: false, message: 'Poster not found' });

    res.json({ success: true, data: {} });
  } catch (error) { next(error); }
};
