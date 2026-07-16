const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      required: true,
    },
    name: { type: String, required: true },
    // Students log in with admissionNumber. Admin/teacher log in with email.
    admissionNumber: { type: String, unique: true, sparse: true },
    email: { type: String, unique: true, sparse: true },
    password: { type: String, required: true }, // bcrypt hash
    class: { type: String }, // e.g. "6"
    section: { type: String }, // e.g. "A"
    rollNumber: { type: String },
    house: {
      type: String,
      enum: ['Pollux', 'Sargas', 'Sirius', 'Deneb'],
    },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    photoUrl: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
