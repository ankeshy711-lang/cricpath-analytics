const express = require('express');
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');
const Match = require('../models/Match');
const User = require('../models/User');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────
// GET /api/analytics/dashboard  (protected)
// Returns: last 10 matches, overall stats, dismissal breakdown,
//          league vs final strike rates, selection probabilities
// ─────────────────────────────────────────────────────────────────
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const source = req.query.source || 'real'; // Default to real

    // Build query filter
    const query = { userId };
    if (source === 'real') query.dataSource = 'real';
    else if (source === 'simulated') query.dataSource = 'simulated';

    // Fetch last 10 matches (most recent first) based on source
    const recentMatches = await Match.find(query)
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Compute dismissal type distribution across matches of this source
    const dismissalAgg = await Match.aggregate([
      { $match: { userId: userObjectId, ...(query.dataSource ? { dataSource: query.dataSource } : {}) } },
      {
        $group: {
          _id: '$dismissalType',
          count: { $sum: 1 },
        },
      },
    ]);

    const dismissalData = dismissalAgg.map((d) => ({
      name: d._id,
      value: d.count,
    }));

    // Impact Score trend for last 10 matches (chronological order for chart)
    const impactTrend = [...recentMatches]
      .reverse()
      .map((m, idx) => ({
        match: `M${idx + 1}`,
        impactScore: m.impactScore,
        matchType: m.matchType,
        runs: m.totalRuns,
      }));

    // League vs Final Strike Rate — fetch fresh user from DB to get latest stats
    const freshUser = await User.findById(userId);
    
    // Choose which stats block to use based on source toggle (if 'all', we could combine, but let's just show real if source is real, sim if sim, combined if all)
    const cs = freshUser.careerStats;
    const ss = freshUser.simulatorStats;
    
    // Helper to combine stats if source='all'
    const getStat = (field) => {
      if (source === 'real') return cs[field] || 0;
      if (source === 'simulated') return ss[field] || 0;
      return (cs[field] || 0) + (ss[field] || 0); // 'all'
    };
    
    const getHighScore = () => {
      if (source === 'real') return cs.highScore || 0;
      if (source === 'simulated') return ss.highScore || 0;
      return Math.max(cs.highScore || 0, ss.highScore || 0);
    }

    const leagueRuns = getStat('leagueRuns');
    const leagueBalls = getStat('leagueBalls');
    const finalRuns = getStat('finalRuns');
    const finalBalls = getStat('finalBalls');
    const totalRuns = getStat('totalRuns');
    const totalBalls = getStat('totalBalls');
    const totalWickets = getStat('totalWickets');
    const totalMatches = getStat('totalMatches');

    const leagueStrikeRate =
      leagueBalls > 0
        ? parseFloat(((leagueRuns / leagueBalls) * 100).toFixed(2))
        : 0;
    const finalStrikeRate =
      finalBalls > 0
        ? parseFloat(((finalRuns / finalBalls) * 100).toFixed(2))
        : 0;

    const strikeRateComparison = [
      { type: 'League', strikeRate: leagueStrikeRate },
      { type: 'Finals/Tournaments', strikeRate: finalStrikeRate },
    ];

    // Overall career summary
    const overallStrikeRate =
      totalBalls > 0
        ? parseFloat(((totalRuns / totalBalls) * 100).toFixed(2))
        : 0;
    const overallAverage =
      totalWickets > 0
        ? parseFloat((totalRuns / totalWickets).toFixed(2))
        : totalRuns || 0;

    // Aggregate selection probabilities (average of last 10 matches)
    const avgSelection = recentMatches.reduce(
      (acc, m) => {
        acc.district += Number(m.selectionProbabilities?.district) || 0;
        acc.state    += Number(m.selectionProbabilities?.state)    || 0;
        acc.ipl      += Number(m.selectionProbabilities?.ipl)      || 0;
        acc.national += Number(m.selectionProbabilities?.national) || 0;
        return acc;
      },
      { district: 0, state: 0, ipl: 0, national: 0 }
    );

    const count = recentMatches.length || 1;
    // BUGFIX: use Number() explicitly; Math.min of string returns NaN
    const selectionProbabilities = {
      district: Math.min(100, parseFloat((avgSelection.district / count).toFixed(1))),
      state:    Math.min(100, parseFloat((avgSelection.state    / count).toFixed(1))),
      ipl:      Math.min(100, parseFloat((avgSelection.ipl      / count).toFixed(1))),
      national: Math.min(100, parseFloat((avgSelection.national / count).toFixed(1))),
    };

    res.json({
      success: true,
      data: {
        careerStats: {
          totalRuns,
          totalMatches,
          highScore: getHighScore(),
          overallStrikeRate,
          overallAverage,
        },
        impactTrend,
        dismissalData,
        strikeRateComparison,
        selectionProbabilities,
        recentMatches,
      },
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
