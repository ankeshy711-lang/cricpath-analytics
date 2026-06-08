/**
 * CricPath Ball-by-Ball Simulation Engine
 * ─────────────────────────────────────────
 * Handles Socket.io events for the live match simulator.
 * Each "room" is one user's active innings.
 *
 * Events received from client:
 *   - joinRoom    { userId, matchType, teamSituation }
 *   - selectShot  { shotType }  ← user picks a shot
 *   - endInnings  {}
 *
 * Events emitted to client:
 *   - roomJoined  { message, state }
 *   - ballResult  { ball, outcome, runs, isWicket, currentScore, ballsFaced, impactScore, pressure }
 *   - inningsOver { totalRuns, ballsFaced, impactScore, dismissalType, selectionProbabilities }
 */

// ─────────────────────────────────────────────────────────────────
// Shot outcome probability tables
// Format: [run_values] with weights per situation
// ─────────────────────────────────────────────────────────────────
const SHOT_PROFILES = {
  // { runs: weight } — weight sums don't need to equal 100
  'Defensive Block': {
    League_Stable:   { 0: 50, 1: 35, 2: 10, W: 5 },
    League_Collapse: { 0: 60, 1: 25, 5: 5, W: 10 },
    Final_Stable:    { 0: 55, 1: 30, 2: 10, W: 5 },
    Final_Collapse:  { 0: 65, 1: 20, 4: 5, W: 10 },
  },
  'Drive': {
    League_Stable:   { 0: 20, 1: 25, 2: 20, 4: 25, 6: 5, W: 5 },
    League_Collapse: { 0: 25, 1: 20, 2: 15, 4: 20, 6: 5, W: 15 },
    Final_Stable:    { 0: 22, 1: 20, 2: 20, 4: 25, 6: 5, W: 8 },
    Final_Collapse:  { 0: 28, 1: 15, 2: 10, 4: 22, 6: 8, W: 17 },
  },
  'Pull Shot': {
    League_Stable:   { 0: 15, 1: 20, 4: 30, 6: 25, W: 10 },
    League_Collapse: { 0: 20, 1: 15, 4: 25, 6: 20, W: 20 },
    Final_Stable:    { 0: 18, 1: 15, 4: 28, 6: 25, W: 14 },
    Final_Collapse:  { 0: 22, 1: 10, 4: 22, 6: 18, W: 28 },
  },
  'Sweep': {
    League_Stable:   { 0: 20, 1: 25, 2: 20, 4: 25, W: 10 },
    League_Collapse: { 0: 25, 1: 20, 2: 15, 4: 20, W: 20 },
    Final_Stable:    { 0: 22, 1: 22, 2: 18, 4: 25, W: 13 },
    Final_Collapse:  { 0: 28, 1: 18, 2: 12, 4: 18, W: 24 },
  },
  'Helicopter Shot': {
    League_Stable:   { 0: 20, 1: 10, 4: 20, 6: 40, W: 10 },
    League_Collapse: { 0: 25, 1: 8, 4: 17, 6: 30, W: 20 },
    Final_Stable:    { 0: 22, 1: 8, 4: 18, 6: 35, W: 17 },
    Final_Collapse:  { 0: 28, 1: 5, 4: 15, 6: 25, W: 27 },
  },
  'Slog': {
    League_Stable:   { 0: 25, 1: 10, 4: 20, 6: 35, W: 10 },
    League_Collapse: { 0: 30, 1: 8, 4: 15, 6: 25, W: 22 },
    Final_Stable:    { 0: 28, 1: 8, 4: 18, 6: 28, W: 18 },
    Final_Collapse:  { 0: 35, 1: 5, 4: 12, 6: 18, W: 30 },
  },
};

const DISMISSAL_TYPES = ['Bowled', 'Caught', 'Run Out', 'LBW'];

// ─────────────────────────────────────────────────────────────────
// Weighted random pick
// ─────────────────────────────────────────────────────────────────
function weightedRandom(weights) {
  const entries = Object.entries(weights);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let rand = Math.random() * total;
  for (const [key, w] of entries) {
    rand -= w;
    if (rand <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

const { calcImpactScore, calcSelectionProbabilities } = require('../utils/scoring');

// ─────────────────────────────────────────────────────────────────
// Main Socket Handler
// ─────────────────────────────────────────────────────────────────
const simulationHandler = (io) => {
  // Store active innings state per socket
  const sessions = new Map();

  io.on('connection', (socket) => {
    console.log(`🏏 Socket connected: ${socket.id}`);

    // ── Join a simulation room ──
    socket.on('joinRoom', ({ matchType, teamSituation }) => {
      const state = {
        matchType: matchType || 'League',
        teamSituation: teamSituation || 'Stable',
        totalRuns: 0,
        ballsFaced: 0,
        isOut: false,
        dismissalType: null,
        ballLog: [],
        pressure: teamSituation === 'Collapse' ? 60 : 30,
      };
      sessions.set(socket.id, state);

      socket.emit('roomJoined', {
        message: `🏏 Innings started! ${matchType} match – Team is ${teamSituation}. Good luck!`,
        state,
      });

      console.log(`  → Room joined: ${matchType} / ${teamSituation}`);
    });

    // ── Process a shot selection ──
    socket.on('selectShot', ({ shotType }) => {
      const state = sessions.get(socket.id);
      if (!state || state.isOut) return;

      const key = `${state.matchType}_${state.teamSituation}`;
      const profile = SHOT_PROFILES[shotType]?.[key] || SHOT_PROFILES['Drive'][key];

      const rawOutcome = weightedRandom(profile);
      const isWicket = rawOutcome === 'W';
      const runsScored = isWicket ? 0 : parseInt(rawOutcome, 10);

      // Update state
      state.totalRuns += runsScored;
      state.ballsFaced += 1;
      state.isOut = isWicket;

      // Evolve pressure
      if (isWicket) {
        state.pressure = Math.min(100, state.pressure + 20);
      } else if (runsScored >= 4) {
        state.pressure = Math.max(10, state.pressure - 10);
      } else if (runsScored === 0) {
        state.pressure = Math.min(100, state.pressure + 5);
      }

      const impactScore = calcImpactScore(
        state.totalRuns,
        state.ballsFaced,
        state.matchType,
        state.teamSituation,
        state.isOut
      );

      // Determine outcome label
      let outcome;
      if (isWicket) outcome = 'WICKET';
      else if (runsScored === 6) outcome = 'SIX!';
      else if (runsScored === 4) outcome = 'FOUR!';
      else if (runsScored === 0) outcome = 'DOT';
      else outcome = `${runsScored} run${runsScored !== 1 ? 's' : ''}`;

      const ballEntry = {
        ballNumber: state.ballsFaced,
        shotType,
        runs: runsScored,
        isWicket,
        outcome,
        pressure: state.pressure,
      };
      state.ballLog.push(ballEntry);

      const result = {
        ball: ballEntry,
        currentScore: state.totalRuns,
        ballsFaced: state.ballsFaced,
        impactScore,
        pressure: state.pressure,
        matchType: state.matchType,
        teamSituation: state.teamSituation,
      };

      socket.emit('ballResult', result);

      // If wicket, auto-end innings
      if (isWicket) {
        const dismissalType =
          DISMISSAL_TYPES[Math.floor(Math.random() * DISMISSAL_TYPES.length)];
        state.dismissalType = dismissalType;

        const selectionProbabilities = calcSelectionProbabilities(
          impactScore,
          state.totalRuns,
          state.matchType,
          state.teamSituation
        );

        socket.emit('inningsOver', {
          totalRuns: state.totalRuns,
          ballsFaced: state.ballsFaced,
          impactScore,
          dismissalType,
          selectionProbabilities,
          ballLog: state.ballLog,
          matchType: state.matchType,
          teamSituation: state.teamSituation,
        });

        sessions.delete(socket.id);
      }
    });

    // ── Manual end innings ──
    socket.on('endInnings', () => {
      const state = sessions.get(socket.id);
      if (!state) return;

      const impactScore = calcImpactScore(
        state.totalRuns,
        state.ballsFaced,
        state.matchType,
        state.teamSituation,
        false
      );

      const selectionProbabilities = calcSelectionProbabilities(
        impactScore,
        state.totalRuns,
        state.matchType,
        state.teamSituation
      );

      socket.emit('inningsOver', {
        totalRuns: state.totalRuns,
        ballsFaced: state.ballsFaced,
        impactScore,
        dismissalType: 'Retired',
        selectionProbabilities,
        ballLog: state.ballLog,
        matchType: state.matchType,
        teamSituation: state.teamSituation,
      });

      sessions.delete(socket.id);
    });

    // ── Disconnect cleanup ──
    socket.on('disconnect', () => {
      sessions.delete(socket.id);
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = simulationHandler;
