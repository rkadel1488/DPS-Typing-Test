const express = require('express');
const Competition = require('../models/Competition');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const competition = await Competition.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ competition });
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const competitions = await Competition.find(filter).sort({ createdAt: -1 });
    res.json({ competitions });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const competition = await Competition.findById(req.params.id);
    if (!competition) return res.status(404).json({ message: 'Not found' });
    res.json({ competition });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/start', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const competition = await Competition.findByIdAndUpdate(
      req.params.id,
      { status: 'running', startedAt: new Date() },
      { new: true }
    );
    res.json({ competition });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/stop', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const competition = await Competition.findByIdAndUpdate(
      req.params.id,
      { status: 'completed', endedAt: new Date() },
      { new: true }
    );
    res.json({ competition });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
