const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Register a new student (admin or teacher)
router.post('/', requireAuth, requireRole('admin', 'teacher'), async (req, res, next) => {
  try {
    const { name, admissionNumber, class: cls, section, rollNumber, house, gender, password, photoUrl } = req.body;

    if (!name || !admissionNumber || !password || !house) {
      return res.status(400).json({ message: 'name, admissionNumber, house and password are required' });
    }

    const existing = await User.findOne({ admissionNumber });
    if (existing) return res.status(409).json({ message: 'Admission number already registered' });

    const hash = await bcrypt.hash(password, 10);

    const student = await User.create({
      role: 'student',
      name,
      admissionNumber,
      class: cls,
      section,
      rollNumber,
      house,
      gender,
      photoUrl,
      password: hash,
    });

    const { password: _pw, ...safeStudent } = student.toObject();
    res.status(201).json({ student: safeStudent });
  } catch (err) {
    next(err);
  }
});

// List / search students (admin, teacher)
router.get('/', requireAuth, requireRole('admin', 'teacher'), async (req, res, next) => {
  try {
    const { house, class: cls, search } = req.query;
    const filter = { role: 'student' };
    if (house) filter.house = house;
    if (cls) filter.class = cls;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const students = await User.find(filter).select('-password').sort({ name: 1 });
    res.json({ students });
  } catch (err) {
    next(err);
  }
});

// Get one student's own profile card (name/class/section/roll/house/photo)
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ student });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAuth, requireRole('admin', 'teacher'), async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates.password; // use reset-password endpoint instead
    const student = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    res.json({ student });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Student deactivated' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
