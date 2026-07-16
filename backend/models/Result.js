const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
  {
    competition: { type: mongoose.Schema.Types.ObjectId, ref: 'Competition', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    passage: { type: mongoose.Schema.Types.ObjectId, ref: 'Passage', required: true },
    house: { type: String },
    class: { type: String },

    // Raw inputs submitted by the client at end of test
    typedText: { type: String, default: '' },
    totalKeystrokes: { type: Number, default: 0 },
    backspaceCount: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, required: true },

    // Server-calculated stats (see utils/scoring.js)
    grossWpm: { type: Number },
    netWpm: { type: Number },
    accuracy: { type: Number },
    correctChars: { type: Number },
    wrongChars: { type: Number },
    correctWords: { type: Number },
    incorrectWords: { type: Number },
    errorRate: { type: Number },
    completionPercent: { type: Number },
    score: { type: Number }, // composite score used for ranking

    disqualified: { type: Boolean, default: false },
    warnings: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ['in_progress', 'submitted', 'disqualified'],
      default: 'in_progress',
    },
  },
  { timestamps: true }
);

// One attempt per student per competition
resultSchema.index({ competition: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Result', resultSchema);
