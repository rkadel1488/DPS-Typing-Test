const express = require('express');
const Passage = require('../models/Passage');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const passage = await Passage.create(req.body);
    res.status(201).json({ passage });
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { category, level } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (level) filter.level = level;
    const passages = await Passage.find(filter).sort({ createdAt: -1 });
    res.json({ passages });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const passage = await Passage.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ passage });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    await Passage.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Passage removed' });
  } catch (err) {
    next(err);
  }
});

// Get one random passage matching a level (and optional category pool) -
// used when a student starts a test.
router.get('/random/:level', requireAuth, async (req, res, next) => {
  try {
    const { level } = req.params;
    const { categories } = req.query; // comma-separated, optional
    const filter = { level, isActive: true };
    if (categories) filter.category = { $in: categories.split(',') };

    const count = await Passage.countDocuments(filter);
    if (count === 0) return res.status(404).json({ message: 'No passages available for this level' });

    const randomIndex = Math.floor(Math.random() * count);
    const passage = await Passage.findOne(filter).skip(randomIndex);
    res.json({ passage });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
