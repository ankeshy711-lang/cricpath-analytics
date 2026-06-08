const mongoose = require('mongoose');

const ballSchema = new mongoose.Schema(
  {
    ballNumber: Number,
    shotType: String,
    runs: Number,
    isWicket: Boolean,
    outcome: String, // e.g. "BOUNDARY", "DOT", "WICKET", "SINGLE"
    pressure: Number, // pressure index at that moment (0-100)
  },
  { _id: false }
);

const selectionProbSchema = new mongoose.Schema(
  {
    district: { type: Number, default: 0 }, // %
    state: { type: Number, default: 0 },
    ipl: { type: Number, default: 0 },
    national: { type: Number, default: 0 },
  },
  { _id: false }
);

const matchSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    dataSource: {
      type: String,
      enum: ['real', 'simulated'],
      default: 'simulated'
    },
    opponent: { type: String },
    venue: { type: String },
    matchDate: { type: Date },
    notes: { type: String },
    matchType: {
      type: String,
      enum: ['League', 'Final', 'Tournament', 'Friendly'],
      required: true,
    },
    teamSituation: {
      type: String,
      enum: ['Stable', 'Collapse', 'Pressure'],
      required: true,
    },
    totalRuns: { type: Number, default: 0 },
    ballsFaced: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    dismissalType: {
      type: String,
      enum: ['Bowled', 'Caught', 'Run Out', 'LBW', 'Retired', 'Not Out'],
      default: 'Not Out',
    },
    impactScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    ballByBall: [ballSchema],
    selectionProbabilities: {
      type: selectionProbSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

// Virtual: strike rate for this match
matchSchema.virtual('strikeRate').get(function () {
  if (this.ballsFaced === 0) return 0;
  return ((this.totalRuns / this.ballsFaced) * 100).toFixed(2);
});

matchSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Match', matchSchema);
