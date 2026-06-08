const express = require('express');
const { protect } = require('../middleware/auth');
const Match = require('../models/Match');
const User = require('../models/User');
const { calcImpactScore, calcSelectionProbabilities } = require('../utils/scoring');

const router = express.Router();

// Helper to update stats atomically
const getStatUpdates = (totalRuns, ballsFaced, dismissalType, matchType) => {
  const isOut = dismissalType !== 'Not Out' && dismissalType !== 'Retired';
  const isFinal = matchType === 'Final' || matchType === 'Tournament';

  return {
    $inc: {
      totalRuns: totalRuns,
      totalBalls: ballsFaced,
      totalMatches: 1,
      totalWickets: isOut ? 1 : 0,
      leagueMatches: isFinal ? 0 : 1,
      finalMatches: isFinal ? 1 : 0,
      leagueRuns: isFinal ? 0 : totalRuns,
      finalRuns: isFinal ? totalRuns : 0,
      leagueBalls: isFinal ? 0 : ballsFaced,
      finalBalls: isFinal ? ballsFaced : 0,
    },
  };
};

const getHighScoreUpdate = (statsField, totalRuns) => {
  return {
    $set: {
      [`${statsField}.highScore`]: {
        $cond: [
          { $gt: [totalRuns, `$${statsField}.highScore`] },
          totalRuns,
          `$${statsField}.highScore`,
        ],
      },
    },
  };
};

// ─────────────────────────────────────────────────────────────────
// POST /api/match/save  (protected) - For Simulator
// ─────────────────────────────────────────────────────────────────
router.post('/save', protect, async (req, res) => {
  try {
    const {
      matchType,
      teamSituation,
      totalRuns,
      ballsFaced,
      dismissalType,
      impactScore,
      ballByBall,
      selectionProbabilities,
    } = req.body;

    // Save match document as simulated
    const match = await Match.create({
      userId: req.user._id,
      dataSource: 'simulated',
      matchType,
      teamSituation,
      totalRuns,
      ballsFaced,
      dismissalType,
      impactScore,
      ballByBall: ballByBall || [],
      selectionProbabilities: selectionProbabilities || {},
    });

    // Update user simulator stats
    const updates = getStatUpdates(totalRuns, ballsFaced, dismissalType, matchType);
    
    // Prefix with simulatorStats.
    const prefixedUpdates = { $inc: {} };
    for(const key in updates.$inc) {
      prefixedUpdates.$inc[`simulatorStats.${key}`] = updates.$inc[key];
    }

    await User.findByIdAndUpdate(req.user._id, prefixedUpdates);
    await User.findByIdAndUpdate(req.user._id, [getHighScoreUpdate('simulatorStats', totalRuns)]);

    res.status(201).json({ success: true, match });
  } catch (err) {
    console.error('Save simulated match error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────
// POST /api/match/real  (protected) - For Real Match Entry
// ─────────────────────────────────────────────────────────────────
router.post('/real', protect, async (req, res) => {
  try {
    const {
      matchDate,
      opponent,
      venue,
      matchType,
      teamSituation,
      totalRuns,
      ballsFaced,
      dismissalType,
      notes,
    } = req.body;

    // Calculate Impact & Probabilities Server-Side
    const isOut = dismissalType !== 'Not Out' && dismissalType !== 'Retired';
    const impactScore = calcImpactScore(totalRuns, ballsFaced, matchType, teamSituation, isOut);
    const selectionProbabilities = calcSelectionProbabilities(impactScore, totalRuns, matchType, teamSituation);

    // Save match document as real
    const match = await Match.create({
      userId: req.user._id,
      dataSource: 'real',
      matchDate,
      opponent,
      venue,
      notes,
      matchType,
      teamSituation,
      totalRuns,
      ballsFaced,
      dismissalType,
      impactScore,
      selectionProbabilities,
    });

    // Update user real career stats
    const updates = getStatUpdates(totalRuns, ballsFaced, dismissalType, matchType);
    
    // Prefix with careerStats.
    const prefixedUpdates = { $inc: {} };
    for(const key in updates.$inc) {
      prefixedUpdates.$inc[`careerStats.${key}`] = updates.$inc[key];
    }

    await User.findByIdAndUpdate(req.user._id, prefixedUpdates);
    await User.findByIdAndUpdate(req.user._id, [getHighScoreUpdate('careerStats', totalRuns)]);

    res.status(201).json({ success: true, match });
  } catch (err) {
    console.error('Save real match error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
