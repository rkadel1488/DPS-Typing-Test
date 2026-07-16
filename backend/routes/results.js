const express = require('express');
const Result = require('../models/Result');
const Passage = require('../models/Passage');
const Competition = require('../models/Competition');
const { requireAuth, requireRole } = require('../middleware/auth');
const { scoreAttempt, rankResults } = require('../utils/scoring');

const router = express.Router();

// Student submits a completed (or disqualified) typing test.
router.post('/submit', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students submit results' });
    }

    const { competitionId, passageId, typedText, timeTakenSeconds, totalKeystrokes, backspaceCount, disqualified, warnings } = req.body;

    const [competition, passage] = await Promise.all([
      Competition.findById(competitionId),
      Passage.findById(passageId),
    ]);

    if (!competition || !passage) {
      return res.status(404).json({ message: 'Competition or passage not found' });
    }

    const stats = disqualified
      ? { grossWpm: 0, netWpm: 0, accuracy: 0, correctChars: 0, wrongChars: 0, correctWords: 0, incorrectWords: 0, errorRate: 100, completionPercent: 0, score: 0, totalKeystrokes, backspaceCount }
      : scoreAttempt({
          originalText: passage.text,
          typedText: typedText || '',
          timeTakenSeconds,
          totalKeystrokes,
          backspaceCount,
        });

    // Look up the student's house/class from the User record via req.user (JWT carries house)
    const result = await Result.findOneAndUpdate(
      { competition: competitionId, student: req.user.id },
      {
        competition: competitionId,
        student: req.user.id,
        passage: passageId,
        house: req.user.house,
        typedText,
        timeTakenSeconds,
        ...stats,
        disqualified: !!disqualified,
        warnings: warnings || 0,
        status: disqualified ? 'disqualified' : 'submitted',
      },
      { upsert: true, new: true }
    );

    res.status(201).json({ result });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You have already submitted a result for this competition' });
    }
    next(err);
  }
});

// Live leaderboard for a competition
router.get('/leaderboard/:competitionId', requireAuth, async (req, res, next) => {
  try {
    const results = await Result.find({
      competition: req.params.competitionId,
      status: 'submitted',
    })
      .populate('student', 'name class section house photoUrl')
      .lean();

    const ranked = rankResults(results).map((r, i) => ({
      rank: i + 1,
      student: r.student,
      house: r.house,
      netWpm: r.netWpm,
      accuracy: r.accuracy,
      score: r.score,
    }));

    res.json({ leaderboard: ranked });
  } catch (err) {
    next(err);
  }
});

// House scoreboard - aggregate points per house for a competition
router.get('/house-scoreboard/:competitionId', requireAuth, async (req, res, next) => {
  try {
    const results = await Result.find({
      competition: req.params.competitionId,
      status: 'submitted',
    }).lean();

    const ranked = rankResults(results);

    // Simple points system: 1st=10, 2nd=7, 3rd=5, 4th=3, then 1 point per participant after
    const pointsForRank = (rank) => {
      if (rank === 1) return 10;
      if (rank === 2) return 7;
      if (rank === 3) return 5;
      if (rank === 4) return 3;
      return 1;
    };

    const houseTotals = {};
    ranked.forEach((r, i) => {
      const house = r.house || 'Unknown';
      houseTotals[house] = (houseTotals[house] || 0) + pointsForRank(i + 1);
    });

    const scoreboard = Object.entries(houseTotals)
      .map(([house, points]) => ({ house, points }))
      .sort((a, b) => b.points - a.points);

    res.json({ scoreboard });
  } catch (err) {
    next(err);
  }
});

// Admin/teacher: full result dashboard stats for a competition
router.get('/dashboard/:competitionId', requireAuth, requireRole('admin', 'teacher'), async (req, res, next) => {
  try {
    const results = await Result.find({
      competition: req.params.competitionId,
      status: 'submitted',
    })
      .populate('student', 'name class house')
      .lean();

    if (results.length === 0) {
      return res.json({
        totalParticipants: 0,
        averageWpm: 0,
        highestWpm: 0,
        lowestWpm: 0,
        averageAccuracy: 0,
        fastestTypist: null,
        mostAccurateTypist: null,
      });
    }

    const wpmValues = results.map((r) => r.netWpm);
    const accValues = results.map((r) => r.accuracy);

    const fastestTypist = results.reduce((a, b) => (b.netWpm > a.netWpm ? b : a));
    const mostAccurateTypist = results.reduce((a, b) => (b.accuracy > a.accuracy ? b : a));

    res.json({
      totalParticipants: results.length,
      averageWpm: Math.round(wpmValues.reduce((a, b) => a + b, 0) / results.length),
      highestWpm: Math.max(...wpmValues),
      lowestWpm: Math.min(...wpmValues),
      averageAccuracy: Math.round(accValues.reduce((a, b) => a + b, 0) / results.length),
      fastestTypist: { name: fastestTypist.student?.name, netWpm: fastestTypist.netWpm },
      mostAccurateTypist: { name: mostAccurateTypist.student?.name, accuracy: mostAccurateTypist.accuracy },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
