'use strict';

// ─── App Controller ───────────────────────────────────────────────────────────

const App = (() => {

  // ── Navigation ────────────────────────────────────────────────────────────

  function showView(id) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const view = document.getElementById('view-' + id);
    const btn  = document.querySelector('[data-view="' + id + '"]');
    if (view) view.classList.add('active');
    if (btn)  btn.classList.add('active');

    if (id === 'dashboard') renderDashboard();
    if (id === 'browse')    renderBrowse();
    if (id === 'progress')  renderProgress();
  }

  // ── Dashboard ─────────────────────────────────────────────────────────────

  function renderDashboard() {
    const stats = Progress.getStats();
    const { streak, overallPct, totalAttempts, weakVerbs, verbScores } = stats;

    // Streak
    el('dash-streak-count').textContent = streak.count;
    el('dash-streak-label').textContent = streak.count === 1 ? 'day streak' : 'day streak';

    // Mastery ring
    el('dash-mastery-pct').textContent = overallPct + '%';
    el('dash-attempts').textContent = totalAttempts + ' questions answered';
    setRing('dash-ring', overallPct);

    // Weak verbs suggestions
    const weakEl = el('dash-weak-verbs');
    if (weakVerbs.length === 0) {
      weakEl.innerHTML = totalAttempts === 0
        ? '<p class="muted">Start practicing to see personalized suggestions!</p>'
        : '<p class="muted">Great work — no weak verbs detected yet.</p>';
    } else {
      weakEl.innerHTML = '<p class="muted">Focus on these:</p>' +
        weakVerbs.map(v => `
          <div class="weak-verb-chip">
            <span class="verb-name">${v.infinitive}</span>
            <span class="score-badge" style="background:${scoreColor(v.score)}">${v.score}%</span>
          </div>`).join('');
    }

    // Recent mastery bars (top 8 most practiced)
    const practiced = verbScores.filter(v => v.attempts > 0).slice(-8).reverse();
    const barsEl = el('dash-bars');
    if (practiced.length === 0) {
      barsEl.innerHTML = '<p class="muted center">No practice data yet.</p>';
    } else {
      barsEl.innerHTML = practiced.map(v => `
        <div class="bar-row">
          <span class="bar-label">${v.infinitive}</span>
          <div class="bar-track">
            <div class="bar-fill" style="width:${v.score}%;background:${scoreColor(v.score)}"></div>
          </div>
          <span class="bar-pct">${v.score}%</span>
        </div>`).join('');
    }
  }

  // ── Browse ────────────────────────────────────────────────────────────────

  function renderBrowse() {
    const listEl = el('browse-verb-list');
    listEl.innerHTML = VERBS.map(v => `
      <button class="verb-list-item" data-infinitive="${v.infinitive}">
        <span class="verb-item-name">${v.infinitive}</span>
        <span class="verb-item-meta">${v.translation}</span>
        <span class="tag ${v.type}">${v.type}</span>
      </button>`).join('');

    listEl.querySelectorAll('.verb-list-item').forEach(btn => {
      btn.addEventListener('click', () => {
        listEl.querySelectorAll('.verb-list-item').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        const verb = VERBS.find(v => v.infinitive === btn.dataset.infinitive);
        renderConjugationTable(verb);
      });
    });

    // Auto-select first verb
    listEl.querySelector('.verb-list-item').click();
  }

  function renderConjugationTable(verb) {
    const tableEl = el('browse-table-container');
    const mastery = Progress.getMasteryForVerb(verb.infinitive);
    const score   = mastery.attempts === 0 ? null : Math.round((mastery.correct / mastery.attempts) * 100);

    let header = `
      <div class="table-header">
        <div>
          <h2 class="verb-title">${verb.infinitive}</h2>
          <p class="verb-subtitle">${verb.translation} &nbsp;·&nbsp;
            <span class="tag ${verb.type}">${verb.type}</span>
            <span class="aux-tag">aux: ${verb.auxiliary}</span>
          </p>
        </div>
        ${score !== null ? `<div class="mastery-pill" style="background:${scoreColor(score)}">${score}% mastery</div>` : ''}
      </div>`;

    let tableRows = '';
    SUBJECT_LABELS.forEach((subj, i) => {
      let cells = '';
      TENSES.forEach(tense => {
        let form;
        if (tense.id === 'passato_prossimo') {
          form = Engine.conjugatePPForTable(verb)[i];
        } else {
          form = Engine.conjugate(verb, tense.id, i, 'm', i < 3 ? 's' : 'p');
        }
        cells += `<td>${form}</td>`;
      });
      tableRows += `<tr><th>${subj}</th>${cells}</tr>`;
    });

    const tenseHeaders = TENSES.map(t =>
      `<th><span class="tense-dot" style="background:${t.color}"></span>${t.name}</th>`
    ).join('');

    tableEl.innerHTML = header + `
      <div class="table-scroll">
        <table class="conj-table">
          <thead><tr><th>Soggetto</th>${tenseHeaders}</tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
      ${verb.auxiliary === 'essere' ? '<p class="essere-note">* Passato Prossimo uses essere — participle agrees with subject\'s gender and number.</p>' : ''}`;
  }

  // ── Quiz ──────────────────────────────────────────────────────────────────

  function initQuizView() {
    // Tense filter buttons
    document.querySelectorAll('.tense-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tense-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Type filter buttons
    document.querySelectorAll('.type-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.type-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    el('quiz-start-btn').addEventListener('click', startQuiz);
    el('quiz-next-btn').addEventListener('click', nextQuizQuestion);
    el('quiz-hint-btn').addEventListener('click', showHint);
    el('quiz-answer-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') handleQuizSubmit();
    });
    el('quiz-submit-btn').addEventListener('click', handleQuizSubmit);
    el('quiz-restart-btn').addEventListener('click', restartQuiz);
  }

  function startQuiz() {
    const activeTenseBtn = document.querySelector('.tense-filter-btn.active');
    const activeTypeBtn  = document.querySelector('.type-filter-btn.active');
    const tense = activeTenseBtn ? activeTenseBtn.dataset.tense : 'all';
    const type  = activeTypeBtn  ? activeTypeBtn.dataset.type   : 'all';

    const q = Quiz.start({ tense, type });
    if (!q) return;

    el('quiz-setup').classList.add('hidden');
    el('quiz-question-area').classList.remove('hidden');
    el('quiz-summary').classList.add('hidden');
    renderQuestion(q);
  }

  function renderQuestion(q) {
    // Progress bar
    const prog = Quiz.getSessionProgress();
    el('quiz-progress-bar').style.width = (prog.questions / prog.total * 100) + '%';
    el('quiz-progress-text').textContent = `${prog.questions}/${prog.total}`;
    el('quiz-score-text').textContent = `${prog.correct} correct`;

    // Tense badge
    const tenseEl = el('quiz-tense-badge');
    tenseEl.textContent  = q.tenseInfo.name;
    tenseEl.style.background = q.tenseInfo.color;

    // Verb display
    el('quiz-verb-display').textContent = q.verb.infinitive;
    el('quiz-verb-translation').textContent = q.verb.translation;

    // Subject
    el('quiz-subject-display').textContent = q.subject.label;

    // Prompt for passato prossimo
    if (q.tense === 'passato_prossimo') {
      el('quiz-input-hint').textContent = 'Type: auxiliary + participle (e.g. "ho parlato")';
    } else {
      el('quiz-input-hint').textContent = 'Type the conjugated form';
    }

    // Reset input
    const input = el('quiz-answer-input');
    input.value = '';
    input.classList.remove('correct', 'incorrect');
    input.disabled = false;
    input.focus();

    el('quiz-feedback').classList.add('hidden');
    el('quiz-feedback').className = 'quiz-feedback hidden';
    el('quiz-submit-btn').classList.remove('hidden');
    el('quiz-hint-btn').classList.remove('hidden');
    el('quiz-next-btn').classList.add('hidden');
  }

  function showHint() {
    const hint = Quiz.getHint();
    el('quiz-answer-input').value = hint;
    el('quiz-answer-input').focus();
    el('quiz-hint-display').textContent = `Hint: "${hint}…"`;
    el('quiz-hint-display').classList.remove('hidden');
  }

  function handleQuizSubmit() {
    const input = el('quiz-answer-input');
    const userInput = input.value.trim();
    if (!userInput) { input.focus(); return; }

    const result = Quiz.submitAnswer(userInput);
    if (!result) return;

    input.disabled = true;
    el('quiz-submit-btn').classList.add('hidden');
    el('quiz-hint-btn').classList.add('hidden');
    el('quiz-hint-display').classList.add('hidden');
    el('quiz-next-btn').classList.remove('hidden');

    const feedbackEl = el('quiz-feedback');
    feedbackEl.classList.remove('hidden');

    if (result.isCorrect) {
      input.classList.add('correct');
      feedbackEl.className = 'quiz-feedback correct';
      feedbackEl.innerHTML = `
        <div class="feedback-icon">✓</div>
        <div class="feedback-text">
          <strong>Corretto!</strong>
          ${result.hinted ? '<span class="hint-note">(Hint was used)</span>' : ''}
        </div>`;
    } else {
      input.classList.add('incorrect');
      feedbackEl.className = 'quiz-feedback incorrect';
      let errHtml = '';
      if (result.errorDetails && result.errorDetails.length) {
        errHtml = '<ul class="error-list">' +
          result.errorDetails.map(e => `<li><span class="err-badge ${e.type.toLowerCase()}">${e.type}</span> ${e.message}</li>`).join('') +
          '</ul>';
      }
      feedbackEl.innerHTML = `
        <div class="feedback-icon">✗</div>
        <div class="feedback-text">
          <strong>Risposta corretta:</strong> <em>${result.correctAnswer}</em>
          ${errHtml}
        </div>`;
    }

    // Update score display
    const prog = Quiz.getSessionProgress();
    el('quiz-score-text').textContent = `${prog.correct} correct`;

    if (Quiz.isSessionDone()) {
      el('quiz-next-btn').textContent = 'See Results';
    }
  }

  function nextQuizQuestion() {
    if (Quiz.isSessionDone()) {
      showSessionSummary();
      return;
    }
    const q = Quiz.nextQuestion();
    if (q) renderQuestion(q);
  }

  function showSessionSummary() {
    const prog  = Quiz.getSessionProgress();
    const pct   = Math.round((prog.correct / prog.total) * 100);
    const stats = Progress.getStats();

    el('quiz-question-area').classList.add('hidden');
    el('quiz-summary').classList.remove('hidden');

    el('summary-score').textContent = `${prog.correct} / ${prog.total}`;
    el('summary-pct').textContent   = pct + '%';
    el('summary-pct').style.color   = scoreColor(pct);
    el('summary-streak').textContent = stats.streak.count;

    let msg = '';
    if (pct === 100) msg = 'Perfetto! Flawless session!';
    else if (pct >= 80) msg = 'Ottimo lavoro! Great work!';
    else if (pct >= 60) msg = 'Buono! Keep practicing.';
    else msg = 'Keep going — practice makes perfect!';
    el('summary-message').textContent = msg;
  }

  function restartQuiz() {
    el('quiz-summary').classList.add('hidden');
    el('quiz-setup').classList.remove('hidden');
    el('quiz-question-area').classList.add('hidden');
    // Reset next button label
    el('quiz-next-btn').textContent = 'Next Question →';
  }

  // ── Progress view ─────────────────────────────────────────────────────────

  function renderProgress() {
    const stats = Progress.getStats();
    const { streak, verbScores, errorCounts, overallPct, totalAttempts, totalCorrect } = stats;

    el('prog-streak').textContent     = streak.count;
    el('prog-overall').textContent    = overallPct + '%';
    el('prog-attempts').textContent   = totalAttempts;
    el('prog-correct').textContent    = totalCorrect;

    // Error type breakdown
    const totalErrors = Object.values(errorCounts).reduce((s, n) => s + n, 0);
    ['Auxiliary', 'Stem', 'Agreement'].forEach(type => {
      const n   = errorCounts[type];
      const pct = totalErrors === 0 ? 0 : Math.round((n / totalErrors) * 100);
      const barEl = el('err-bar-' + type.toLowerCase());
      const pctEl = el('err-pct-' + type.toLowerCase());
      if (barEl) barEl.style.width = pct + '%';
      if (pctEl) pctEl.textContent = n + ' errors (' + pct + '%)';
    });

    // Mastery list (all practiced verbs, weakest first)
    const practiced = verbScores.filter(v => v.attempts > 0);
    const masteryEl = el('prog-mastery-list');
    if (practiced.length === 0) {
      masteryEl.innerHTML = '<p class="muted center">No data yet — start practicing!</p>';
    } else {
      masteryEl.innerHTML = practiced.map(v => `
        <div class="mastery-row">
          <div class="mastery-row-info">
            <span class="verb-name">${v.infinitive}</span>
            <span class="muted">${v.correct}/${v.attempts} correct</span>
          </div>
          <div class="bar-track wide">
            <div class="bar-fill" style="width:${v.score}%;background:${scoreColor(v.score)}"></div>
          </div>
          <span class="bar-pct">${v.score}%</span>
        </div>`).join('');
    }

    // Reset button
    el('prog-reset-btn').onclick = () => {
      if (confirm('Reset all progress data? This cannot be undone.')) {
        Progress.reset();
        renderProgress();
        renderDashboard();
      }
    };
  }

  // ── Utilities ─────────────────────────────────────────────────────────────

  function el(id) { return document.getElementById(id); }

  function scoreColor(score) {
    if (score >= 80) return '#27AE60';
    if (score >= 60) return '#E67E22';
    return '#E74C3C';
  }

  function setRing(id, pct) {
    const ring = document.getElementById(id);
    if (!ring) return;
    const circumference = 2 * Math.PI * 36;
    const offset = circumference - (pct / 100) * circumference;
    const circle = ring.querySelector('.ring-progress');
    if (circle) {
      circle.style.strokeDasharray  = circumference;
      circle.style.strokeDashoffset = offset;
      circle.style.stroke = scoreColor(pct);
    }
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function init() {
    // Nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => showView(btn.dataset.view));
    });

    // Quick-start button on dashboard
    document.getElementById('dash-quick-start').addEventListener('click', () => {
      showView('quiz');
    });

    initQuizView();
    showView('dashboard');
  }

  return { init };

})();

document.addEventListener('DOMContentLoaded', App.init);
