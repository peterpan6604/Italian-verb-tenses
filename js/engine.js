'use strict';

// ─── Conjugation Engine ───────────────────────────────────────────────────────
// Pure functions — no side effects, no global state mutations.

const Engine = (() => {

  // Regular-verb present endings by group
  const PRESENTE_ENDINGS = {
    are:     ['o', 'i', 'a', 'iamo', 'ate', 'ano'],
    ere:     ['o', 'i', 'e', 'iamo', 'ete', 'ono'],
    ire:     ['o', 'i', 'e', 'iamo', 'ite', 'ono'],
    ire_isc: ['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono'],
  };

  const IMPERFETTO_ENDINGS = {
    are: ['avo', 'avi', 'ava', 'avamo', 'avate', 'avano'],
    ere: ['evo', 'evi', 'eva', 'evamo', 'evate', 'evano'],
    ire: ['ivo', 'ivi', 'iva', 'ivamo', 'ivate', 'ivano'],
  };

  // Futuro & condizionale share the same stem, different endings
  const FUTURO_ENDINGS      = ['ò', 'ai', 'à', 'emo', 'ete', 'anno'];
  const CONDIZIONALE_ENDINGS = ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'];

  // ── Helpers ────────────────────────────────────────────────────────────────

  function getRoot(infinitive, group) {
    return infinitive.slice(0, infinitive.length - group.length);
  }

  function getFuturoStem(infinitive, group) {
    if (group === 'are') {
      // parlare → parl + er = parler
      return getRoot(infinitive, 'are') + 'er';
    }
    // ere / ire: remove trailing 'e'  →  vender / partir
    return infinitive.slice(0, -1);
  }

  function getParticiple(verb) {
    if (verb.participle) return verb.participle; // explicit (irregular or override)
    const root = getRoot(verb.infinitive, verb.group);
    const map = { are: 'ato', ere: 'uto', ire: 'ito' };
    return root + map[verb.group];
  }

  // Agreement suffix for essere-auxiliary participles
  function agreementSuffix(gender, number) {
    if (number === 's') return gender === 'f' ? 'a' : 'o';
    return gender === 'f' ? 'e' : 'i';
  }

  // ── Core conjugation ──────────────────────────────────────────────────────

  function conjugate(verb, tense, subjectIndex, gender, number) {
    gender = gender || 'm';
    number = number || 's';

    if (tense === 'passato_prossimo') {
      return _conjugatePP(verb, subjectIndex, gender, number);
    }

    // Irregular verb: look up the form directly
    if (verb.type === 'irregular') {
      return verb.forms[tense][subjectIndex];
    }

    // Regular verb
    const root  = getRoot(verb.infinitive, verb.group);
    const group = verb.group;

    if (tense === 'presente') {
      const key = (group === 'ire' && verb.ire_subtype === 'isc') ? 'ire_isc' : group;
      return root + PRESENTE_ENDINGS[key][subjectIndex];
    }

    if (tense === 'imperfetto') {
      return root + IMPERFETTO_ENDINGS[group][subjectIndex];
    }

    const stem = getFuturoStem(verb.infinitive, group);
    if (tense === 'futuro')      return stem + FUTURO_ENDINGS[subjectIndex];
    if (tense === 'condizionale') return stem + CONDIZIONALE_ENDINGS[subjectIndex];

    return '';
  }

  function _conjugatePP(verb, subjectIndex, gender, number) {
    const participle = getParticiple(verb);
    if (verb.auxiliary === 'avere') {
      return AUX_AVERE[subjectIndex] + ' ' + participle;
    }
    // essere: auxiliary + agreement-inflected participle
    const stem   = participle.slice(0, -1); // strip trailing 'o'
    const suffix = agreementSuffix(gender, number);
    return AUX_ESSERE[subjectIndex] + ' ' + stem + suffix;
  }

  // ── Full conjugation table for one tense ─────────────────────────────────
  // Returns 6-element array of display strings.
  // For PP+essere, shows "stem+o/a" (m/s default) and notes agreement needed.

  function conjugateAll(verb, tense) {
    return [0, 1, 2, 3, 4, 5].map(i => conjugate(verb, tense, i, 'm', i < 3 ? 's' : 'p'));
  }

  // For browse table: essere PP shows "X/Y" agreement variants
  function conjugatePPForTable(verb) {
    const participle = getParticiple(verb);
    if (verb.auxiliary === 'avere') {
      return AUX_AVERE.map(a => a + ' ' + participle);
    }
    const stem = participle.slice(0, -1);
    return [
      AUX_ESSERE[0] + ' ' + stem + 'o/a',
      AUX_ESSERE[1] + ' ' + stem + 'o/a',
      AUX_ESSERE[2] + ' ' + stem + 'o / ' + AUX_ESSERE[2] + ' ' + stem + 'a',
      AUX_ESSERE[3] + ' ' + stem + 'i/e',
      AUX_ESSERE[4] + ' ' + stem + 'i/e',
      AUX_ESSERE[5] + ' ' + stem + 'i/e',
    ];
  }

  // ── Error analysis for Passato Prossimo answers ───────────────────────────
  // Returns array of { type, message } objects.
  function analyzeError(userInput, correctAnswer, verb, gender, number) {
    const errors = [];
    const uParts = userInput.trim().toLowerCase().split(/\s+/);
    const cParts = correctAnswer.trim().toLowerCase().split(/\s+/);

    const uAux = uParts[0] || '';
    const cAux = cParts[0] || '';
    const uPart = uParts.slice(1).join(' ');
    const cPart = cParts.slice(1).join(' ');

    if (normalizeAccents(uAux) !== normalizeAccents(cAux)) {
      const expected = verb.auxiliary === 'avere' ? 'avere auxiliary (ho/hai/ha…)' : 'essere auxiliary (sono/sei/è…)';
      errors.push({ type: 'Auxiliary', message: `Used "${uAux}" — expected ${expected}.` });
    }

    if (uPart && normalizeAccents(uPart) !== normalizeAccents(cPart)) {
      if (verb.auxiliary === 'essere' && uPart.length > 0) {
        const cStem = cPart.slice(0, -1);
        const uStem = uPart.slice(0, -1);
        if (normalizeAccents(uStem) !== normalizeAccents(cStem)) {
          errors.push({ type: 'Stem', message: `Participle stem wrong: "${uPart}" should be "${cPart}".` });
        } else {
          const expSuffix = agreementSuffix(gender, number);
          errors.push({ type: 'Agreement', message: `Agreement wrong: expected "${cPart}" (${gender === 'f' ? 'feminine' : 'masculine'}${number === 'p' ? ' plural' : ' singular'}).` });
        }
      } else {
        errors.push({ type: 'Stem', message: `Participle wrong: "${uPart}" should be "${cPart}".` });
      }
    } else if (!uPart && cPart) {
      errors.push({ type: 'Stem', message: `Missing participle — expected "${cPart}".` });
    }

    return errors;
  }

  // Strip accent marks for lenient comparison
  function normalizeAccents(str) {
    return (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function answersMatch(userInput, correctAnswer) {
    return normalizeAccents(userInput.trim().toLowerCase()) ===
           normalizeAccents(correctAnswer.trim().toLowerCase());
  }

  return { conjugate, conjugateAll, conjugatePPForTable, getParticiple, analyzeError, answersMatch, normalizeAccents };

})();
