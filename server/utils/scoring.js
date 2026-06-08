// server/utils/scoring.js

/**
 * Calculate Impact Score based on runs, strike rate, and situation.
 */
function calcImpactScore(totalRuns, ballsFaced, matchType, teamSituation, isOut) {
  const sr = ballsFaced > 0 ? (totalRuns / ballsFaced) * 100 : 0;
  let base = Math.min(50, totalRuns * 0.5);         // Runs contribution (max 50)
  let srBonus = Math.min(30, (sr - 100) * 0.3);     // SR above 100 bonus (max 30)
  srBonus = Math.max(0, srBonus);
  
  let pressureBonus = 0;
  if (teamSituation === 'Collapse' || teamSituation === 'Pressure') pressureBonus += 10;
  if (matchType === 'Final' || matchType === 'Tournament') pressureBonus += 10;
  
  const penalty = isOut ? 0 : 5;                    // Not out bonus
  return Math.min(100, Math.max(0, Math.round(base + srBonus + pressureBonus + penalty)));
}

/**
 * Calculate Selection Probabilities based on impact score and situation.
 */
function calcSelectionProbabilities(impactScore, totalRuns, matchType, teamSituation) {
  const base = impactScore;
  const runsBonus = Math.min(20, totalRuns * 0.2);
  const finalBonus = (matchType === 'Final' || matchType === 'Tournament') ? 10 : 0;
  const collapseBonus = (teamSituation === 'Collapse' || teamSituation === 'Pressure') ? 8 : 0;
  
  const raw = base + runsBonus + finalBonus + collapseBonus;

  return {
    district: Math.min(95, Math.round(raw * 0.85)),
    state:    Math.min(80, Math.round(raw * 0.65)),
    ipl:      Math.min(60, Math.round(raw * 0.45)),
    national: Math.min(40, Math.round(raw * 0.28)),
  };
}

module.exports = {
  calcImpactScore,
  calcSelectionProbabilities
};
