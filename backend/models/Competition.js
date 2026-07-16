const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, default: 'DPS Typing Championship' },
    level: {
      type: String,
      enum: ['Junior', 'Middle', 'Senior'],
      required: true,
    },
    durationSeconds: {
      type: Number,
      required: true,
      enum: [60, 180, 300, 600], // 1 / 3 / 5 / 10 minutes
    },
    allowedClasses: [{ type: String }],
    allowedHouses: [{ type: String }],
    passageCategories: [{ type: String }], // restrict passage pool, optional
    status: {
      type: String,
      enum: ['draft', 'running', 'completed'],
      default: 'draft',
    },
    startedAt: { type: Date },
    endedAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Competition', competitionSchema);
