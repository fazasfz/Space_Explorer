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
