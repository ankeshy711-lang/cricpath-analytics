const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const careerStatsSchema = new mongoose.Schema(
  {
    totalRuns: { type: Number, default: 0 },
    totalBalls: { type: Number, default: 0 },
    totalMatches: { type: Number, default: 0 },
    highScore: { type: Number, default: 0 },
    totalWickets: { type: Number, default: 0 }, // times dismissed
    leagueMatches: { type: Number, default: 0 },
    finalMatches: { type: Number, default: 0 },
    leagueRuns: { type: Number, default: 0 },
    finalRuns: { type: Number, default: 0 },
    leagueBalls: { type: Number, default: 0 },
    finalBalls: { type: Number, default: 0 },
  },
  { _id: false }
);

// Virtual: overall average
careerStatsSchema.virtual('average').get(function () {
  if (this.totalWickets === 0) return this.totalRuns;
  return (this.totalRuns / this.totalWickets).toFixed(2);
});

// Virtual: overall strike rate
careerStatsSchema.virtual('strikeRate').get(function () {
  if (this.totalBalls === 0) return 0;
  return ((this.totalRuns / this.totalBalls) * 100).toFixed(2);
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries by default
    },
    careerStats: {
      type: careerStatsSchema,
      default: () => ({}),
    },
    simulatorStats: {
      type: careerStatsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method: compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
