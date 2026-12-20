const express = require('express');
const router = express.Router();
const Observation = require('../models/Observation');

router.post('/', async (req, res) => {
  try {
    const {
      objectName,
      object,
      objectType,
      constellation,
      observedAt,
      datetime,
      locationName,
      location,
      equipment,
      seeing,
      bortleScale,
      bortle,
      photoUrl,
      notes,
      rating
    } = req.body;

    const obs = new Observation({
      objectName: objectName || object,
      objectType: objectType || 'Other',
      constellation,
      observedAt: observedAt || datetime || Date.now(),
      locationName: locationName || location,
      equipment,
      seeing: seeing ?? 'good',
      bortleScale: bortleScale ?? bortle ?? 5,
      photoUrl,
      notes,
      rating: rating ?? 3
    });

    await obs.save();
    res.status(201).json(obs);
  } catch (err) {
    console.error('Observation create error:', err);
    res.status(400).json({ message: err.message || 'Failed to save observation.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const data = await Observation.find({}).sort({ observedAt: -1 });
    res.json(data);
  } catch (err) {
    console.error('Observation fetch error:', err);
    res.status(500).json({ message: 'Failed to retrieve observations.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const {
      objectName,
      object,
      objectType,
      constellation,
      observedAt,
      datetime,
      locationName,
      location,
      equipment,
      seeing,
      bortleScale,
      bortle,
      photoUrl,
      notes,
      rating
    } = req.body;

    const updatePayload = {
      ...(objectName || object ? { objectName: objectName || object } : {}),
      ...(objectType !== undefined ? { objectType: objectType || 'Other' } : {}),
      ...(constellation !== undefined ? { constellation } : {}),
      ...(observedAt || datetime ? { observedAt: observedAt || datetime } : {}),
      ...(locationName !== undefined || location !== undefined
        ? { locationName: locationName ?? location }
        : {}),
      ...(equipment !== undefined ? { equipment } : {}),
      ...(seeing !== undefined ? { seeing } : {}),
      ...(bortleScale !== undefined || bortle !== undefined
        ? { bortleScale: Number(bortleScale ?? bortle) }
        : {}),
      ...(photoUrl !== undefined ? { photoUrl } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(rating !== undefined ? { rating: Number(rating) } : {})
    };

    const updated = await Observation.findByIdAndUpdate(req.params.id, updatePayload, {
      returnDocument: 'after',
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ message: 'Observation not found.' });
    }

    res.json(updated);
  } catch (err) {
    console.error('Observation update error:', err);
    res.status(400).json({ message: err.message || 'Failed to update observation.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Observation.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Observation not found.' });
    }
    res.json({ message: 'Observation deleted.', id: req.params.id });
  } catch (err) {
    console.error('Observation delete error:', err);
    res.status(500).json({ message: 'Failed to delete observation.' });
  }
});

module.exports = router;
