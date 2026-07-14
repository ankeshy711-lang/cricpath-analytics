const express = require('express');
const { protect } = require('../middleware/auth');
const Match = require('../models/Match');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────
// POST /api/ai-scout  (protected)
// Streams a Claude AI coaching report via SSE.
// Falls back to a mock streamed report if no valid API key is set.
// ─────────────────────────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const user   = req.user;
    const recentMatches = await Match.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const cs = user.careerStats;
    const overallSR  = cs.totalBalls > 0
      ? ((cs.totalRuns / cs.totalBalls) * 100).toFixed(2) : 0;
    const overallAvg = cs.totalWickets > 0
      ? (cs.totalRuns / cs.totalWickets).toFixed(2) : cs.totalRuns;

    const dismissalSummary = recentMatches.reduce((acc, m) => {
      acc[m.dismissalType] = (acc[m.dismissalType] || 0) + 1;
      return acc;
    }, {});

    const avgImpact = recentMatches.length > 0
      ? (recentMatches.reduce((s, m) => s + m.impactScore, 0) / recentMatches.length).toFixed(1)
      : 0;

    // Set SSE headers immediately so the client knows it's a stream
    res.setHeader('Content-Type',    'text/event-stream');
    res.setHeader('Cache-Control',   'no-cache');
    res.setHeader('Connection',      'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    // ── Helper: stream text word-by-word with a small delay ──
    const streamText = async (text) => {
      const words = text.split(' ');
      for (const word of words) {
        if (res.writableEnded) break;
        res.write(`data: ${JSON.stringify({ text: word + ' ' })}\n\n`);
        await new Promise((r) => setTimeout(r, 18));
      }
    };

    const runFallback = async () => {
      const engineReport = buildAnalyticsEngineReport(user.name, cs, recentMatches, overallSR, overallAvg, avgImpact, dismissalSummary);
      for (const section of engineReport) {
        await streamText(section);
        if (res.writableEnded) break;
        await new Promise((r) => setTimeout(r, 80));
      }
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    };

    // ── Check if we have a valid Claude API key ──
    const apiKey = process.env.CLAUDE_API_KEY || '';
    const hasValidKey =
      apiKey.length > 20 &&
      !apiKey.includes('xxx') &&
      !apiKey.includes('sk-ant-xxx');

    if (!hasValidKey) {
      // ── ANALYTICS ENGINE MODE ──
      console.log('⚠️  No valid CLAUDE_API_KEY – using Analytics Engine');
      await runFallback();
      return;
    }

    // ── LIVE MODE: Claude API streaming ──
    try {
      const Anthropic = require('@anthropic-ai/sdk');
      const client = new Anthropic({ apiKey });
      const prompt = buildPrompt(user, cs, recentMatches, overallAvg, overallSR, dismissalSummary, avgImpact);

      let hasSentClaudeText = false;

      const stream = client.messages.stream({
        model:      'claude-3-5-sonnet-20240620',
        max_tokens: 1500,
        messages:   [{ role: 'user', content: prompt }],
      });

      stream.on('text', (text) => {
        hasSentClaudeText = true;
        if (!res.writableEnded) res.write(`data: ${JSON.stringify({ text })}\n\n`);
      });

      stream.on('error', async (err) => {
        console.error('Claude stream error:', err.message);
        if (!hasSentClaudeText && !res.writableEnded) {
          console.log('⚠️  Claude failed before streaming. Falling back to Analytics Engine.');
          await runFallback();
        } else if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ text: '\n\n[Connection interrupted. Presenting partial report.]' })}\n\n`);
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          res.end();
        }
      });

      stream.on('finalMessage', () => {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          res.end();
        }
      });

      req.on('close', () => { try { stream.abort(); } catch (_) {} });
    } catch (claudeErr) {
      console.error('Claude setup error:', claudeErr.message);
      if (!res.writableEnded) {
        console.log('⚠️  Claude setup failed. Falling back to Analytics Engine.');
        await runFallback();
      }
    }

  } catch (err) {
    console.error('AI Scout error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: err.message });
    } else if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  }
});

// ─────────────────────────────────────────────────────────────────
// Build Claude prompt
// ─────────────────────────────────────────────────────────────────
function buildPrompt(user, cs, recentMatches, overallAvg, overallSR, dismissalSummary, avgImpact) {
  return `You are an elite AI cricket scout and performance coach for the CricPath platform.

Analyse the following cricket player performance data and provide a detailed, personalized coaching report:

**Player:** ${user.name}

**Career Statistics:**
- Total Matches: ${cs.totalMatches}
- Total Runs: ${cs.totalRuns}
- High Score: ${cs.highScore}
- Overall Batting Average: ${overallAvg}
- Overall Strike Rate: ${overallSR}
- League Matches: ${cs.leagueMatches} | League Runs: ${cs.leagueRuns}
- Final Matches: ${cs.finalMatches} | Final Runs: ${cs.finalRuns}

**Recent Form (Last ${recentMatches.length} matches):**
${recentMatches.map((m, i) =>
  `  Match ${i + 1}: ${m.matchType} | ${m.teamSituation} | ${m.totalRuns} runs (${m.ballsFaced} balls) | Impact: ${m.impactScore}/100 | Dismissal: ${m.dismissalType}`
).join('\n')}

**Dismissal Pattern:**
${Object.entries(dismissalSummary).map(([type, count]) => `  - ${type}: ${count} times`).join('\n')}

**Average Impact Score:** ${avgImpact}/100

Please provide:
1. **Overall Performance Assessment** – A brutally honest evaluation
2. **Key Strengths** – What this player does well
3. **Critical Weaknesses** – Areas holding them back from higher selection
4. **Pressure Situation Analysis** – How they perform in Finals vs Leagues and under team collapse
5. **Technical Coaching Advice** – Specific, actionable drills and techniques
6. **Selection Outlook** – Realistic assessment at District, State, IPL, and National levels
7. **30-Day Improvement Plan** – A structured plan to improve their selection chances

Be specific, use cricket terminology, and make the advice feel personalized and premium.`;
}

// ─────────────────────────────────────────────────────────────────
// Build Analytics Engine Report (Fallback mode)
// ─────────────────────────────────────────────────────────────────
function buildAnalyticsEngineReport(name, cs, matches, sr, avg, avgImpact, dismissals) {
  const hasMatches = matches.length > 0;
  if (!hasMatches) {
    return [
      `## ⚙️ CricPath Analytics Engine Report for ${name}\n\n`,
      `> ℹ️ **No Match Data** – Play some matches in the Simulator or log Real Matches to get a full analysis.\n\n`,
    ];
  }

  // 1. Batting Average Trends
  const avgNum = parseFloat(avg);
  let avgAnalysis = '';
  if (avgNum >= 45) avgAnalysis = `An elite batting average of **${avg}** places you in the upper echelon of run-scorers. You are demonstrating exceptional consistency.`;
  else if (avgNum >= 30) avgAnalysis = `A solid average of **${avg}** indicates you are a dependable middle-order anchor.`;
  else avgAnalysis = `A batting average of **${avg}** suggests vulnerability to early dismissals. Building a foundation in the first few overs is critical.`;

  // 2. Strike Rate Analysis
  const srNum = parseFloat(sr);
  let srAnalysis = '';
  if (srNum >= 150) srAnalysis = `Your strike rate of **${sr}** is phenomenal, showcasing true aggressive intent and boundary-hitting ability.`;
  else if (srNum >= 120) srAnalysis = `A strike rate of **${sr}** is healthy for limited-overs cricket, balancing rotation of strike with boundary hitting.`;
  else srAnalysis = `Your strike rate of **${sr}** is slightly defensive. You may need to take more calculated risks to accelerate the run rate.`;

  // 3. Match-Type & Pressure
  let pressureAnalysis = '';
  const leagueSR = cs.leagueBalls > 0 ? (cs.leagueRuns / cs.leagueBalls) * 100 : 0;
  const finalSR = cs.finalBalls > 0 ? (cs.finalRuns / cs.finalBalls) * 100 : 0;

  if (cs.finalMatches > 0 && cs.leagueMatches > 0) {
    if (finalSR > leagueSR + 10) pressureAnalysis = `You are a **Big Match Player**. Your strike rate improves in Finals (${finalSR.toFixed(1)}) compared to Leagues (${leagueSR.toFixed(1)}).`;
    else if (finalSR < leagueSR - 10) pressureAnalysis = `You tend to **buckle under pressure**. Your strike rate drops significantly in Finals (${finalSR.toFixed(1)}) compared to Leagues (${leagueSR.toFixed(1)}).`;
    else pressureAnalysis = `You show **unwavering composure**. Your performance remains consistent regardless of whether it's a League or Final match.`;
  } else {
    pressureAnalysis = `Play a mix of League and Final matches to generate pressure performance insights.`;
  }

  // 4. Impact Score Trends
  const impactNum = parseFloat(avgImpact);
  let impactAnalysis = '';
  if (impactNum >= 65) impactAnalysis = `An average Impact Score of **${avgImpact}/100** proves you are a genuine match-winner.`;
  else if (impactNum >= 45) impactAnalysis = `An average Impact Score of **${avgImpact}/100** shows you make meaningful contributions to the team's success.`;
  else impactAnalysis = `Your Impact Score of **${avgImpact}/100** is below par. Focus on accelerating the run rate and finishing the innings.`;

  // 5. Dismissal Patterns
  let dismissalAnalysis = '';
  if (Object.keys(dismissals).length > 0) {
    const mostCommonDismissal = Object.keys(dismissals).reduce((a, b) => dismissals[a] > dismissals[b] ? a : b);
    const count = dismissals[mostCommonDismissal];
    const pct = ((count / matches.length) * 100).toFixed(0);
    
    if (mostCommonDismissal === 'Not Out' || mostCommonDismissal === 'Retired') {
      dismissalAnalysis = `You have a fantastic habit of staying unbeaten (**${pct}%** of recent innings). This finishing ability is highly sought after.`;
    } else if (mostCommonDismissal === 'Bowled' || mostCommonDismissal === 'LBW') {
      dismissalAnalysis = `You are getting dismissed **${mostCommonDismissal}** frequently (${pct}%). Work on your footwork and playing with a straight bat to cover the line of the ball.`;
    } else if (mostCommonDismissal === 'Caught') {
      dismissalAnalysis = `**Caught** is your most common dismissal (${pct}%). While aggression is good, you need to improve your shot selection and learn to keep the ball on the ground early in your innings.`;
    } else if (mostCommonDismissal === 'Run Out') {
      dismissalAnalysis = `Getting **Run Out** (${pct}%) points to a lack of communication or poor fitness. Work on your calling and sprint speed between the wickets.`;
    }
  } else {
    dismissalAnalysis = `Insufficient dismissal data to identify patterns.`;
  }

  // 6. Selection Readiness
  let selectionAnalysis = '';
  if (impactNum >= 75 && cs.totalMatches >= 10) selectionAnalysis = `🔥 **State/IPL Ready:** Your metrics are outstanding. You are ready for higher-level trials.`;
  else if (impactNum >= 55 && cs.totalMatches >= 5) selectionAnalysis = `✅ **District Level:** You are performing well enough to secure a spot in strong district teams.`;
  else selectionAnalysis = `🎯 **Development Phase:** Continue playing matches to build your stats before targeting higher selections.`;

  return [
    `## ⚙️ CricPath Analytics Engine Report\n\n`,
    `> ℹ️ **Analytics Mode** – This report was generated by the internal rule-based engine. Add a CLAUDE_API_KEY for true LLM-powered coaching.\n\n`,
    `### 1. Overall Performance Assessment\n\n`,
    `${avgAnalysis} ${srAnalysis}\n\n`,
    `### 2. Match Impact & Pressure Analysis\n\n`,
    `${impactAnalysis} ${pressureAnalysis}\n\n`,
    `### 3. Dismissal & Technique Breakdown\n\n`,
    `${dismissalAnalysis}\n\n`,
    `### 4. Selection Outlook\n\n`,
    `${selectionAnalysis}\n\n`,
    `---\n*Generated by Advanced Rule-Based Analytics Engine*`,
  ];
}

module.exports = router;
