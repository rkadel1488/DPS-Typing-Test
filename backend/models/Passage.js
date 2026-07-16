const mongoose = require('mongoose');

const passageSchema = new mongoose.Schema(
  {
    title: { type: String },
    text: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'General English',
        'Science',
        'Technology',
        'Inspirational Quotes',
        'Literature',
        'Famous Speeches',
        'CBSE',
        'Nepal',
        'Current Affairs',
      ],
      default: 'General English',
    },
    level: {
      type: String,
      enum: ['Junior', 'Middle', 'Senior'],
      default: 'Middle',
    },
    wordCount: { type: Number },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

passageSchema.pre('save', function (next) {
  if (this.text) {
    this.wordCount = this.text.trim().split(/\s+/).length;
  }
  next();
});

module.exports = mongoose.model('Passage', passageSchema);
