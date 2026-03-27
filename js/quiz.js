'use strict';

// ─── Quiz Engine ──────────────────────────────────────────────────────────────

const Quiz = (() => {

  const SESSION_LENGTH = 10; // questions per session

  // Internal state
  let state = {
    active: false,
    tenseFilter: 'all',    // tense id or 'all'
    typeFilter:  'all',    // 'all' | 'regular' | 'irregular'
    current:  null,        // current question object
    session:  { questions: 0, correct: 0 },
    hintLevel: 0,
    answered: false,
  };

  // ── Question generation ───────────────────────────────────────────────────

  function _pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function _getVerbPool() {
    if (state.typeFilter === 'all') return VERBS;
    return VERBS.filter(v => v.type === state.typeFilter);
  }

  function _getTensePool() {
    if (state.tenseFilter === 'all') return TENSES.map(t => t.id);
    return [state.tenseFilter];
  }

  function generateQuestion() {
    const verbs  = _getVerbPool();
    const tenses = _getTensePool();
    if (!verbs.length || !tenses.length) return null;

    // Bias toward weak verbs: 40% chance to pick from a weak verb if stats exist
    let verb;
    const stats = Progress.getStats();
    const weakInfinitives = stats.weakVerbs.map(v => v.infinitive);
    const weakPool = verbs.filter(v => weakInfinitives.includes(v.infinitive));
    if (weakPool.length && Math.random() < 0.4) {
      verb = _pickRandom(weakPool);
    } else {
      verb = _pickRandom(verbs);
    }

    const tense  = _pickRandom(tenses);
    const isPPEssere = tense === 'passato_prossimo' && verb.auxiliary === 'essere';

    // Pick subject
    const subjectPool = isPPEssere ? QUIZ_SUBJECTS_ESSERE : QUIZ_SUBJECTS_STANDARD;
    const subject = _pickRandom(subjectPool);

    const correctAnswer = Engine.conjugate(verb, tense, subject.index, subject.gender, subject.number);

    return {
      verb,
      tense,
      tenseInfo: TENSES.find(t => t.id === tense),
      subject,
      correctAnswer,
      isPPEssere,
    };
  }

  // ── Session management ────────────────────────────────────────────────────

  function start(options) {
    state.tenseFilter = (options && options.tense) || 'all';
    state.typeFilter  = (options && options.type)  || 'all';
    state.session     = { questions: 0, correct: 0 };
    state.active      = true;
    state.answered    = false;
    state.hintLevel   = 0;
    state.current     = generateQuestion();
    return state.current;
  }

  function nextQuestion() {
    if (state.session.questions >= SESSION_LENGTH) {
      state.active = false;
      return null;
    }
    state.hintLevel = 0;
    state.answered  = false;
    state.current   = generateQuestion();
    return state.current;
  }

  function isSessionDone() {
    return state.session.questions >= SESSION_LENGTH;
  }

  function getSessionProgress() {
    return { ...state.session, total: SESSION_LENGTH };
  }

  // ── Answer validation ─────────────────────────────────────────────────────

  function submitAnswer(userInput) {
    if (!state.current || state.answered) return null;
    state.answered = true;

    const { verb, tense, subject, correctAnswer, isPPEssere } = state.current;
    const isCorrect = Engine.answersMatch(userInput, correctAnswer);

    // Error analysis for passato prossimo
    let errorTypes = [];
    let errorDetails = [];
    if (!isCorrect && tense === 'passato_prossimo') {
      errorDetails = Engine.analyzeError(
        userInput, correctAnswer, verb, subject.gender, subject.number
      );
      errorTypes = errorDetails.map(e => e.type);
    } else if (!isCorrect) {
      // Non-compound tense: simple stem/form error
      errorTypes = ['Stem'];
    }

    state.session.questions += 1;
    if (isCorrect) state.session.correct += 1;

    // Record to progress
    const hinted = state.hintLevel > 0;
    Progress.recordAnswer({ verb, tense, correct: isCorrect && !hinted, errorTypes });

    // Save session when done
    if (state.session.questions >= SESSION_LENGTH) {
      Progress.recordSession(state.session);
    }

    return {
      isCorrect,
      correctAnswer,
      errorDetails,
      userInput,
      hinted,
    };
  }

  // ── Hint system ───────────────────────────────────────────────────────────

  function getHint() {
    if (!state.current) return '';
    const answer = state.current.correctAnswer;
    state.hintLevel = Math.min(state.hintLevel + 1, answer.length);
    return answer.slice(0, state.hintLevel);
  }

  function getState() { return { ...state }; }

  return { start, nextQuestion, submitAnswer, getHint, isSessionDone, getSessionProgress, getState };

})();
