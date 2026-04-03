'use strict';

// ─── Tense metadata ───────────────────────────────────────────────────────────
const TENSES = [
  { id: 'presente',         name: 'Presente',         desc: 'Present / Habitual actions',      color: '#3498DB', example: 'I speak / I am speaking',        isCompound: false },
  { id: 'passato_prossimo', name: 'Passato Prossimo', desc: 'Completed past actions',           color: '#9B59B6', example: 'I spoke / I have spoken',         isCompound: true  },
  { id: 'imperfetto',       name: 'Imperfetto',       desc: 'Ongoing / Descriptive past',       color: '#27AE60', example: 'I was speaking / I used to speak', isCompound: false },
  { id: 'futuro',           name: 'Futuro',           desc: 'Future / Intentions',              color: '#E67E22', example: 'I will speak',                     isCompound: false },
  { id: 'condizionale',     name: 'Condizionale',     desc: 'Possibility / Politeness',         color: '#1ABC9C', example: 'I would speak',                    isCompound: false },
];

// ─── Subject pronouns (indices 0–5) ───────────────────────────────────────────
const SUBJECT_LABELS = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'];

// ─── Fixed auxiliary conjugations ─────────────────────────────────────────────
const AUX_AVERE  = ['ho',   'hai', 'ha', 'abbiamo', 'avete', 'hanno'];
const AUX_ESSERE = ['sono', 'sei', 'è', 'siamo',   'siete', 'sono' ];

// ─── Quiz subject pool ────────────────────────────────────────────────────────
// Used when generating quiz questions that require gender context (PP+essere)
const QUIZ_SUBJECTS_ESSERE = [
  { label: 'io (m)',    index: 0, gender: 'm', number: 's' },
  { label: 'io (f)',    index: 0, gender: 'f', number: 's' },
  { label: 'tu (m)',    index: 1, gender: 'm', number: 's' },
  { label: 'tu (f)',    index: 1, gender: 'f', number: 's' },
  { label: 'lui',       index: 2, gender: 'm', number: 's' },
  { label: 'lei',       index: 2, gender: 'f', number: 's' },
  { label: 'noi (m)',   index: 3, gender: 'm', number: 'p' },
  { label: 'noi (f)',   index: 3, gender: 'f', number: 'p' },
  { label: 'voi (m)',   index: 4, gender: 'm', number: 'p' },
  { label: 'voi (f)',   index: 4, gender: 'f', number: 'p' },
  { label: 'loro (m)',  index: 5, gender: 'm', number: 'p' },
  { label: 'loro (f)',  index: 5, gender: 'f', number: 'p' },
];

const QUIZ_SUBJECTS_STANDARD = [
  { label: 'io',      index: 0, gender: 'm', number: 's' },
  { label: 'tu',      index: 1, gender: 'm', number: 's' },
  { label: 'lui/lei', index: 2, gender: 'm', number: 's' },
  { label: 'noi',     index: 3, gender: 'm', number: 'p' },
  { label: 'voi',     index: 4, gender: 'm', number: 'p' },
  { label: 'loro',    index: 5, gender: 'm', number: 'p' },
];

// ─── Verb database ────────────────────────────────────────────────────────────
const VERBS = [

  // ══════════════════════════════════════════════════════
  //  PRIORITY 1 — IRREGULAR VERBS (hardcoded forms)
  // ══════════════════════════════════════════════════════

  {
    infinitive: 'essere',
    type: 'irregular',
    translation: 'to be',
    auxiliary: 'essere',
    participle: 'stato',
    forms: {
      presente:     ['sono', 'sei', 'è',      'siamo',   'siete',  'sono'      ],
      imperfetto:   ['ero',  'eri', 'era',     'eravamo', 'eravate','erano'     ],
      futuro:       ['sarò', 'sarai','sarà',   'saremo',  'sarete', 'saranno'   ],
      condizionale: ['sarei','saresti','sarebbe','saremmo','sareste','sarebbero'],
    },
  },

  {
    infinitive: 'avere',
    type: 'irregular',
    translation: 'to have',
    auxiliary: 'avere',
    participle: 'avuto',
    forms: {
      presente:     ['ho',    'hai',    'ha',      'abbiamo', 'avete',  'hanno'     ],
      imperfetto:   ['avevo', 'avevi',  'aveva',   'avevamo', 'avevate','avevano'   ],
      futuro:       ['avrò',  'avrai',  'avrà',    'avremo',  'avrete', 'avranno'   ],
      condizionale: ['avrei', 'avresti','avrebbe', 'avremmo', 'avreste','avrebbero' ],
    },
  },

  {
    infinitive: 'fare',
    type: 'irregular',
    translation: 'to do / to make',
    auxiliary: 'avere',
    participle: 'fatto',
    forms: {
      presente:     ['faccio', 'fai',    'fa',      'facciamo','fate',   'fanno'     ],
      imperfetto:   ['facevo', 'facevi', 'faceva',  'facevamo','facevate','facevano' ],
      futuro:       ['farò',   'farai',  'farà',    'faremo',  'farete', 'faranno'   ],
      condizionale: ['farei',  'faresti','farebbe', 'faremmo', 'fareste','farebbero' ],
    },
  },

  {
    infinitive: 'andare',
    type: 'irregular',
    translation: 'to go',
    auxiliary: 'essere',
    participle: 'andato',
    forms: {
      presente:     ['vado',   'vai',    'va',      'andiamo', 'andate', 'vanno'     ],
      imperfetto:   ['andavo', 'andavi', 'andava',  'andavamo','andavate','andavano' ],
      futuro:       ['andrò',  'andrai', 'andrà',   'andremo', 'andrete','andranno'  ],
      condizionale: ['andrei', 'andresti','andrebbe','andremmo','andreste','andrebbero'],
    },
  },

  {
    infinitive: 'potere',
    type: 'irregular',
    translation: 'can / to be able to',
    auxiliary: 'avere',
    participle: 'potuto',
    forms: {
      presente:     ['posso',  'puoi',    'può',     'possiamo','potete', 'possono'   ],
      imperfetto:   ['potevo', 'potevi',  'poteva',  'potevamo','potevate','potevano' ],
      futuro:       ['potrò',  'potrai',  'potrà',   'potremo', 'potrete','potranno'  ],
      condizionale: ['potrei', 'potresti','potrebbe','potremmo','potreste','potrebbero'],
    },
  },

  {
    infinitive: 'volere',
    type: 'irregular',
    translation: 'to want',
    auxiliary: 'avere',
    participle: 'voluto',
    forms: {
      presente:     ['voglio', 'vuoi',    'vuole',   'vogliamo','volete', 'vogliono'  ],
      imperfetto:   ['volevo', 'volevi',  'voleva',  'volevamo','volevate','volevano' ],
      futuro:       ['vorrò',  'vorrai',  'vorrà',   'vorremo', 'vorrete','vorranno'  ],
      condizionale: ['vorrei', 'vorresti','vorrebbe','vorremmo','vorreste','vorrebbero'],
    },
  },

  {
    infinitive: 'dovere',
    type: 'irregular',
    translation: 'must / to have to',
    auxiliary: 'avere',
    participle: 'dovuto',
    forms: {
      presente:     ['devo',   'devi',    'deve',    'dobbiamo','dovete', 'devono'    ],
      imperfetto:   ['dovevo', 'dovevi',  'doveva',  'dovevamo','dovevate','dovevano' ],
      futuro:       ['dovrò',  'dovrai',  'dovrà',   'dovremo', 'dovrete','dovranno'  ],
      condizionale: ['dovrei', 'dovresti','dovrebbe','dovremmo','dovreste','dovrebbero'],
    },
  },

  {
    infinitive: 'dire',
    type: 'irregular',
    translation: 'to say / to tell',
    auxiliary: 'avere',
    participle: 'detto',
    forms: {
      presente:     ['dico',   'dici',    'dice',    'diciamo', 'dite',   'dicono'    ],
      imperfetto:   ['dicevo', 'dicevi',  'diceva',  'dicevamo','dicevate','dicevano' ],
      futuro:       ['dirò',   'dirai',   'dirà',    'diremo',  'direte', 'diranno'   ],
      condizionale: ['direi',  'diresti', 'direbbe', 'diremmo', 'direste','direbbero' ],
    },
  },

  {
    infinitive: 'venire',
    type: 'irregular',
    translation: 'to come',
    auxiliary: 'essere',
    participle: 'venuto',
    forms: {
      presente:     ['vengo',  'vieni',   'viene',   'veniamo', 'venite', 'vengono'   ],
      imperfetto:   ['venivo', 'venivi',  'veniva',  'venivamo','venivate','venivano' ],
      futuro:       ['verrò',  'verrai',  'verrà',   'verremo', 'verrete','verranno'  ],
      condizionale: ['verrei', 'verresti','verrebbe','verremmo','verreste','verrebbero'],
    },
  },

  {
    infinitive: 'sapere',
    type: 'irregular',
    translation: 'to know (facts)',
    auxiliary: 'avere',
    participle: 'saputo',
    forms: {
      presente:     ['so',     'sai',     'sa',      'sappiamo','sapete', 'sanno'     ],
      imperfetto:   ['sapevo', 'sapevi',  'sapeva',  'sapevamo','sapevate','sapevano' ],
      futuro:       ['saprò',  'saprai',  'saprà',   'sapremo', 'saprete','sapranno'  ],
      condizionale: ['saprei', 'sapresti','saprebbe','sapremmo','sapreste','saprebbero'],
    },
  },

  // ══════════════════════════════════════════════════════
  //  REGULAR VERBS
  // ══════════════════════════════════════════════════════

  // -ARE (avere)
  { infinitive: 'parlare',  type: 'regular', group: 'are', auxiliary: 'avere',  translation: 'to speak'          },
  { infinitive: 'lavorare', type: 'regular', group: 'are', auxiliary: 'avere',  translation: 'to work'           },
  { infinitive: 'comprare', type: 'regular', group: 'are', auxiliary: 'avere',  translation: 'to buy'            },
  { infinitive: 'abitare',  type: 'regular', group: 'are', auxiliary: 'avere',  translation: 'to live / reside'  },
  // -ARE (essere) — movement verb
  { infinitive: 'arrivare', type: 'regular', group: 'are', auxiliary: 'essere', translation: 'to arrive'         },

  // -ERE (avere)
  { infinitive: 'vendere',  type: 'regular', group: 'ere', auxiliary: 'avere',  translation: 'to sell'           },
  { infinitive: 'credere',  type: 'regular', group: 'ere', auxiliary: 'avere',  translation: 'to believe'        },

  // -IRE standard (avere / essere)
  { infinitive: 'dormire',  type: 'regular', group: 'ire', ire_subtype: 'standard', auxiliary: 'avere',  translation: 'to sleep'          },
  { infinitive: 'partire',  type: 'regular', group: 'ire', ire_subtype: 'standard', auxiliary: 'essere', translation: 'to leave / depart' },

  // -IRE isc-pattern (avere)
  { infinitive: 'finire',   type: 'regular', group: 'ire', ire_subtype: 'isc', auxiliary: 'avere',  translation: 'to finish'         },
  { infinitive: 'capire',   type: 'regular', group: 'ire', ire_subtype: 'isc', auxiliary: 'avere',  translation: 'to understand'     },
];
