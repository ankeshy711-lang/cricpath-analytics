const express = require('express');
const { protect } = require('../middleware/auth');
const Match = require('../models/Match');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────
// GET /api/analytics/history  (protected)
// Returns all matches for the user, sorted newest first
// ─────────────────────────────────────────────────────────────────
router.get('/history', protect, async (req, res) => {
  try {
    const source = req.query.source || 'all';
    const query = { userId: req.user._id };
    
    if (source === 'real') query.dataSource = 'real';
    else if (source === 'simulated') query.dataSource = 'simulated';

    const matches = await Match.find(query)
      .select('matchType teamSituation totalRuns ballsFaced dismissalType impactScore selectionProbabilities createdAt dataSource')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, matches, count: matches.length });
  } catch (err) {
    console.error('History error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
