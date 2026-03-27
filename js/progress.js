'use strict';

// ─── Progress & Analytics ─────────────────────────────────────────────────────
// All data stored in localStorage under a single key.

const Progress = (() => {

  const STORAGE_KEY = 'esperto_dei_verbi_v1';

  // Default shape of saved data
  function _defaults() {
    return {
      mastery: {},        // { 'parlare': { correct: 0, attempts: 0 } }
      error_logs: [],     // [{ verb, tense, error_type, ts }]
      streak: { count: 0, last_date: null },
      sessions: [],       // [{ date, total, correct }]
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return _defaults();
      return Object.assign(_defaults(), JSON.parse(raw));
    } catch (e) {
      return _defaults();
    }
  }

  function save(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  // ── Streak management ─────────────────────────────────────────────────────

  function _todayStr() {
    return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  }

  function _updateStreak(data) {
    const today = _todayStr();
    const last  = data.streak.last_date;
    if (last === today) return; // already practiced today
    if (last === null) {
      data.streak = { count: 1, last_date: today };
      return;
    }
    const diff = Math.round((new Date(today) - new Date(last)) / 86400000);
    if (diff === 1) {
      data.streak.count += 1;
    } else {
      data.streak.count = 1; // streak broken
    }
    data.streak.last_date = today;
  }

  // ── Public API ────────────────────────────────────────────────────────────

  function recordAnswer({ verb, tense, correct, errorTypes }) {
    const data = load();
    const key  = verb.infinitive;

    if (!data.mastery[key]) data.mastery[key] = { correct: 0, attempts: 0 };
    data.mastery[key].attempts += 1;
    if (correct) data.mastery[key].correct += 1;

    if (!correct && errorTypes && errorTypes.length) {
      errorTypes.forEach(type => {
        data.error_logs.push({ verb: key, tense, error_type: type, ts: Date.now() });
      });
      // Keep error log bounded
      if (data.error_logs.length > 500) data.error_logs = data.error_logs.slice(-500);
    }

    save(data);
  }

  function recordSession({ total, correct }) {
    const data = load();
    _updateStreak(data);
    data.sessions.push({ date: _todayStr(), total, correct });
    if (data.sessions.length > 90) data.sessions = data.sessions.slice(-90);
    save(data);
  }

  function getStats() {
    const data   = load();
    const mastery = data.mastery;

    // Per-verb mastery scores (0–100)
    const verbScores = Object.entries(mastery).map(([infinitive, m]) => ({
      infinitive,
      score: m.attempts === 0 ? 0 : Math.round((m.correct / m.attempts) * 100),
      correct: m.correct,
      attempts: m.attempts,
    })).sort((a, b) => a.score - b.score); // weakest first

    // Error type breakdown
    const errorCounts = { Auxiliary: 0, Stem: 0, Agreement: 0 };
    data.error_logs.forEach(e => {
      if (errorCounts[e.error_type] !== undefined) errorCounts[e.error_type]++;
    });

    // Overall mastery %
    const totalAttempts = Object.values(mastery).reduce((s, m) => s + m.attempts, 0);
    const totalCorrect  = Object.values(mastery).reduce((s, m) => s + m.correct, 0);
    const overallPct    = totalAttempts === 0 ? 0 : Math.round((totalCorrect / totalAttempts) * 100);

    // Verbs with low mastery to prioritize in suggestions
    const weakVerbs = verbScores.filter(v => v.attempts >= 3 && v.score < 70).slice(0, 3);

    return {
      streak:      data.streak,
      verbScores,
      errorCounts,
      overallPct,
      totalAttempts,
      totalCorrect,
      weakVerbs,
      sessions: data.sessions,
    };
  }

  function getMasteryForVerb(infinitive) {
    const data = load();
    return data.mastery[infinitive] || { correct: 0, attempts: 0 };
  }

  function reset() {
    save(_defaults());
  }

  return { recordAnswer, recordSession, getStats, getMasteryForVerb, reset };

})();
