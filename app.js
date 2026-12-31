/* Tune Quest — a Duolingo-style music game for kids. Plain JS, no build step. */

const $ = (s) => document.querySelector(s);
const app = $('#app');

const QUESTIONS_PER_LESSON = 5;
const LIVES = 3;

// ---------- Music data ----------
const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BASE_FREQ = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.00, A: 440.00, B: 493.88 };
// Sticker palette — matches the printed Kids Color-Coded Songbook dots so the
// on-screen circles and the stickers on the real keyboard are the same colour.
const NOTE_COLORS = { C: '#e8364f', D: '#f0821a', E: '#f2b705', F: '#1aa345', G: '#1f6fd4', A: '#8b3fd4', B: '#e0529c' };
const NOTE_COLOR_NAMES = { C: 'Red', D: 'Orange', E: 'Yellow', F: 'Green', G: 'Blue', A: 'Purple', B: 'Pink' };
// Right hand in Middle C position: thumb on C, pinky on G, pinky reaches up to A.
const FINGERS = { C: 1, D: 2, E: 3, F: 4, G: 5, A: 5, B: 5 };
const FINGER_NAMES = { 1: 'Thumb', 2: 'Index', 3: 'Middle', 4: 'Ring', 5: 'Pinky' };

// Guitar: one-finger chord shapes on the bottom 3 strings (G–B–e).
const CHORDS = {
  C:  { color: '#e8364f', colorName: 'Red',    spot: '2nd string, 1st fret' },
  G:  { color: '#1f6fd4', colorName: 'Blue',   spot: '1st string, 3rd fret' },
  G7: { color: '#1f6fd4', colorName: 'Blue',   spot: '1st string, 1st fret' },
  F:  { color: '#1aa345', colorName: 'Green',  spot: '2nd string 1st fret + 3rd string 2nd fret' },
  Em: { color: '#f0821a', colorName: 'Orange', spot: 'Open — no fingers!' },
  Am: { color: '#8b3fd4', colorName: 'Purple', spot: '2nd string 1st fret + 3rd string 2nd fret' },
};
// Extended piano range: 3 octaves (C3 to C6)
const PIANO_KEYS = [
  ...NOTES.map((n) => n + '3'),
  ...NOTES.map((n) => n + '4'),
  ...NOTES.map((n) => n + '5'),
  ...NOTES.map((n) => n + '6'),
  'C6'
];
const freqOf = (name) => {
  const baseNote = name[0];
  const octave = parseInt(name.slice(1)) || 4;
  const baseFreq = BASE_FREQ[baseNote];
  return baseFreq * Math.pow(2, octave - 4);
};
const ICONS = { identify: '🎵', compare: '↕️', beats: '🥁', climb: '🪜', theory: '📖', song: '🎶' };

const SONGS = {
  twinkle: {
    id: 'twinkle',
    name: 'Twinkle Twinkle Little Star',
    notes: ['C', 'C', 'G', 'A', 'G', 'F', 'E', 'D', 'C'],
    lyrics: ['Twin', 'kle', 'Twin', 'kle', 'Lit', 'tle', 'Star', 'Up', 'High'],
    description: 'A classic lullaby loved by children worldwide',
    difficulty: 'Easy',
    key: 'C Major',
    bpm: 120,
    noteCount: 9,
    icon: '⭐',
    tags: ['Lullaby', 'Classic'],
    noteGap: 0.6,
  },
  happy: {
    id: 'happy',
    name: 'Happy Birthday',
    notes: ['C', 'C', 'D', 'C', 'F', 'E'],
    lyrics: ['Hap', 'py', 'Birth', 'day', 'to', 'you'],
    description: 'The most famous birthday song ever',
    difficulty: 'Easy',
    key: 'C Major',
    bpm: 110,
    noteCount: 6,
    icon: '🎂',
    tags: ['Celebration', 'Classic'],
    noteGap: 0.5,
  },
  mary: {
    id: 'mary',
    name: 'Mary Had A Little Lamb',
    notes: ['E', 'D', 'C', 'D', 'E', 'E', 'E'],
    lyrics: ['Ma', 'ry', 'had', 'a', 'lamb', 'lamb', 'lamb'],
    description: 'A beloved nursery rhyme',
    difficulty: 'Easy',
    key: 'C Major',
    bpm: 100,
    noteCount: 7,
    icon: '🐑',
    tags: ['Nursery', 'Classic'],
    noteGap: 0.6,
  },
  jingle: {
    id: 'jingle',
    name: 'Jingle Bells',
    notes: ['E', 'E', 'E', 'E', 'E', 'E', 'E', 'G', 'C', 'D', 'E'],
    lyrics: ['Jin', 'gle', 'Bells', 'Jin', 'gle', 'Bells', 'All', 'the', 'way', 'Ho', 'Hoo'],
    description: 'A holiday favorite with a catchy melody',
    difficulty: 'Medium',
    key: 'C Major',
    bpm: 130,
    noteCount: 11,
    icon: '🔔',
    tags: ['Holiday', 'Fun'],
    noteGap: 0.45,
  },
  chandamama: {
    id: 'chandamama',
    name: 'Chanda Mama (Hindi)',
    notes: ['G', 'C5', 'C5', 'B', 'A', 'G', 'F', 'E', 'D', 'C'],
    lyrics: ['Chan', 'da', 'Ma', 'ma', 'Aa', 'ree', 'aa', 'ree', 'Ho', 'Ho'],
    description: 'Popular Hindi nursery rhyme - "Moon Uncle" - gentle and soothing',
    difficulty: 'Easy',
    key: 'C Major',
    bpm: 90,
    noteCount: 10,
    icon: '🌙',
    tags: ['Hindi', 'Lullaby', 'Cultural'],
    noteGap: 0.7,
  },
  baabaa: {
    id: 'baabaa',
    name: 'Baa Baa Black Sheep (Hindi)',
    notes: ['C', 'C', 'G', 'A', 'G', 'F', 'E', 'D', 'C'],
    lyrics: ['Baa', 'Baa', 'Baa', 'Baa', 'Black', 'Sheep', 'Have', 'You', 'Wool'],
    description: 'Hindi version of famous nursery rhyme - playful and fun',
    difficulty: 'Easy',
    key: 'C Major',
    bpm: 110,
    noteCount: 9,
    icon: '🐑',
    tags: ['Hindi', 'Nursery', 'Cultural'],
    noteGap: 0.6,
  },
  mehendi: {
    id: 'mehendi',
    name: 'Mehendi Laga Ke (Bollywood)',
    notes: ['D', 'E', 'F', 'G', 'A', 'G', 'F', 'E', 'D'],
    lyrics: ['Me', 'hen', 'di', 'La', 'ga', 'Ke', 'Ra', 'ha', 'Hoon'],
    description: 'Popular Bollywood song - intermediate level - wedding favorite',
    difficulty: 'Medium',
    key: 'D Major',
    bpm: 140,
    noteCount: 9,
    icon: '💃',
    tags: ['Bollywood', 'Wedding', 'Hindi'],
    noteGap: 0.43,
  },
  raga: {
    id: 'raga',
    name: 'Raag Yaman (Indian Classical)',
    notes: ['G', 'A', 'B', 'C5', 'D5', 'C5', 'B', 'A', 'G'],
    lyrics: ['Raa', 'gaa', 'Ya', 'maan', 'Shu', 'ddha', 'Raa', 'gaa', 'Om'],
    description: 'Indian classical raga - beautiful and meditative - advanced techniques',
    difficulty: 'Hard',
    key: 'G Major',
    bpm: 80,
    noteCount: 9,
    icon: '🎼',
    tags: ['Classical', 'Indian', 'Advanced'],
    noteGap: 0.8,
  },
};

// ---------- Kids songbook (ages 4–7) ----------
// Each line is written as space-separated cells: NOTE:syllable[@chord]
// "–" as a syllable means "hold the last word" — the dot still gets tapped.
function parseLine(src) {
  return src.trim().split(/\s+/).map((cell) => {
    const [head, chord] = cell.split('@');
    const [note, syl] = head.split(':');
    return { note: /\d/.test(note) ? note : note + '4', syl: syl.replace(/_/g, ' '), chord: chord || null };
  });
}

const KID_SONGBOOK_SRC = {
  twinkle: {
    name: 'Twinkle, Twinkle, Little Star', icon: '⭐', bpm: 90, beats: 4,
    tip: 'Keep fingers curved like you are holding a bubble. Hold the last dot of each line for two slow beats.',
    strum: 'Four slow down-strums on every chord. Thumb relaxed behind the neck!',
    lines: [
      { l: 'C:Twin@C C:kle G:twin G:kle A:lit@F A:tle G:star@C' },
      { l: 'F:How@F F:I E:won@C E:der D:what@G D:you C:are@C' },
      { l: 'G:Up@C G:a F:bove@F F:the E:world@C E:so D:high@G' },
      { l: 'G:Like@C G:a F:dia@F F:mond E:in@C E:the D:sky@G' },
      { l: 'C:Twin@C C:kle G:twin G:kle A:lit@F A:tle G:star@C' },
      { l: 'F:How@F F:I E:won@C E:der D:what@G D:you C:are@C' },
    ],
  },
  mrsun: {
    name: 'Mr. Sun, Sun, Mr. Golden Sun', icon: '☀️', bpm: 100, beats: 4,
    tip: 'A great warm-up. Sing the words while your fingers walk gently up and down the keys.',
    strum: 'Only two chords — Red C and Blue G7. Perfect for practising smooth switches.',
    lines: [
      { l: 'C:Oh@C E:Mis G:ter G:Sun G:Sun F:Mis E:ter D:Gol C:den C:Sun' },
      { l: 'D:Please@G7 E:shine F:down F:on E:me D:– C:–@C' },
      { l: 'C:Oh@C E:Mis G:ter G:Sun G:Sun F:Mis E:ter D:Gol C:den C:Sun' },
      { l: 'D:Hid@G7 E:ing F:be G:hind F:a E:tree D:– C:–@C' },
      { l: 'C:These@C E:lit G:tle G:chil G:dren F:are E:ask D:ing C:you' },
      { l: 'D:To@G7 E:please F:come F:out E:so D:we C:can C:play@C C:with C:you' },
      { l: 'C:Oh@C E:Mis G:ter G:Sun G:Sun F:Mis E:ter D:Gol C:den C:Sun' },
      { l: 'D:Please@G7 E:shine F:down G:on F:me E:– D:– C:–@C' },
    ],
  },
  sunshine: {
    name: 'You Are My Sunshine', icon: '🌞', bpm: 95, beats: 3,
    tip: 'Stays right inside the C–A sticker keys. Play slowly and smile while you sing!',
    strum: 'Sway side to side. Strum gently on the word where each colour badge appears.',
    lines: [
      { l: 'C:You F:are G:my A:sun@C A:shine' },
      { l: 'G:my A:on G:ly F:sun F:shine' },
      { l: 'F:You G:make A:me A:hap@F A:py G:when F:skies F:are F:gray@C' },
      { l: "F:You'll G:nev A:er@F A:know G:dear F:how F:much D:I D:love@C C:you" },
      { l: "F:Please G:don't A:take@C G:my F:sun@G F:shine F:a C:way@C" },
    ],
  },
  threebirds: {
    name: 'Three Little Birds', icon: '🐦', bpm: 85, beats: 4,
    tip: 'Tap a steady, happy reggae beat with your foot before you start the melody.',
    strum: 'Bouncy reggae feel — tap your foot on 1-2-3-4 and strum softly on the colour beats.',
    lines: [
      { s: 'Chorus', l: "E:Don't@C E:wor D:ry C:a C:bout D:a E:thing E:– E:–" },
      { l: "D:Cause E:ev F:ry@F F:lit E:tle D:thing C:gon C:na D:be E:al D:right@C C:–" },
      { s: 'Verse', l: 'C:Rise@C D:up E:this E:morn E:in F:smiled G:with G:the G:ris F:in E:sun' },
      { l: 'G:Three@G F:lit E:tle D:birds C:pitch D:by E:my E:door E:step' },
      { l: 'E:Sing@C E:in D:sweet C:songs C:of D:mel E:o D:dies C:pure C:and C:true' },
      { l: 'C:Say D:in E:This@G D:is C:my C:mes@F D:sage E:to D:you@C C:ou C:ou' },
    ],
  },
  countonme: {
    name: 'Count on Me', icon: '🤝', bpm: 100, beats: 4,
    tip: 'The camp finale! Ages 4–6 play the melody while the older kids strum the chords.',
    strum: 'Ages 7–10 strum Down-Down-Up. Ages 4–6 play Red C, Open Em and Purple Am down-strums.',
    lines: [
      { s: 'Verse 1', l: 'E:If@C E:you F:ev G:er G:find A:your G:self F:stuck E:in E:the D:mid D:dle C:of C:the C:sea@Em' },
      { l: "C:I'll@Am D:sail E:the F:world E:to@G D:find@F C:you" },
      { l: "E:If@C E:you F:ev G:er G:find A:your G:self F:lost E:in E:the D:dark D:and C:you C:can't C:see@Em" },
      { l: "C:I'll@Am D:be E:the F:light E:to@G D:guide@F C:you" },
      { s: 'Chorus', l: 'E:You E:can@C F:count G:on G:me' },
      { l: "G:Like F:one@Em E:two D:three C:I'll@Am D:be@G E:there@F" },
      { l: 'E:And E:I F:know@C G:when G:I G:need G:it' },
      { l: "G:I F:can E:count@Em D:on C:you C:like D:four@Am E:three D:two D:you'll@G C:be@F C:there" },
      { s: 'Ending', l: "C:Cause D:that's E:what@C G:friends G:are F:sup E:posed D:to C:do C:oh@Em C:yeah" },
    ],
  },
  birthday: {
    name: 'Happy Birthday to You', icon: '🎂', bpm: 100, beats: 3,
    tip: 'Keep your fingers steady on Red C, and reach up to Purple A on the third line.',
    strum: 'Count 1-2-3, 1-2-3 (waltz). Hold each chord for three smooth down-strums.',
    lines: [
      { l: 'C:Hap C:py D:Birth@C C:day F:to E:you@G7' },
      { l: 'C:Hap C:py D:Birth@G7 C:day G:to F:you@C' },
      { l: 'C:Hap C:py A:Birth@C F:day E:dear D:friend@F' },
      { l: 'G:Hap G:py F:Birth@C C:day D:to@G7 C:you@C' },
    ],
  },
  bus: {
    name: 'The Wheels on the Bus', icon: '🚌', bpm: 110, beats: 4,
    tip: 'Do the hand-rolling motions between verses! Once you know verse one, every verse uses the same notes.',
    strum: 'Just two chords — Red C and Blue G7. Sing all your favourite verses with the same pattern.',
    lines: [
      { l: 'C:The F:wheels@C F:on F:the A:bus G:go F:round F:and F:round' },
      { l: 'G:Round@G7 E:and C:round' },
      { l: 'A:Round@C G:and F:round' },
      { l: 'C:The F:wheels@C F:on F:the A:bus G:go F:round F:and F:round' },
      { l: 'G:All@G7 C:through C:the F:town@C' },
    ],
  },
  babyshark: {
    name: 'Baby Shark', icon: '🦈', bpm: 115, beats: 4,
    tip: 'Bounce one finger on Blue G for every "doo" and finish on Green F.',
    strum: 'Fast down-strums on every "doo"! Shout the big finish on Red C.',
    lines: [
      { l: 'D:Ba@C E:by G:shark G:doo G:doo G:doo G:doo G:doo G:doo' },
      { l: 'D:Ba@F E:by G:shark G:doo G:doo G:doo G:doo G:doo G:doo' },
      { l: 'D:Ba@Am E:by G:shark G:doo G:doo G:doo G:doo G:doo G:doo' },
      { l: 'G:Ba@G G:by F:shark@C' },
    ],
  },
};

const KID_SONGS = Object.fromEntries(
  Object.entries(KID_SONGBOOK_SRC).map(([id, s]) => [
    id,
    { ...s, id, lines: s.lines.map((ln) => ({ section: ln.s || null, cells: parseLine(ln.l) })) },
  ])
);

const UNITS = [
  {
    id: 'u1', title: 'Meet the notes', desc: 'Learn to recognise each note by ear.', color: '#58cc02',
    lessons: NOTES.slice(1).map((_, i) => ({
      id: `u1-${i + 1}`, title: `Notes ${NOTES.slice(0, i + 2).join(', ')}`,
      kind: 'identify', pool: NOTES.slice(0, i + 2),
    })),
  },
  {
    id: 'u2', title: 'Higher or lower', desc: 'Which sound is higher? Start close, then jump further.', color: '#1cb0f6',
    lessons: [
      { id: 'u2-1', title: 'Close neighbours', kind: 'compare', gap: 1 },
      { id: 'u2-2', title: 'Skip a note', kind: 'compare', gap: 2 },
      { id: 'u2-3', title: 'Bigger jumps', kind: 'compare', gap: 3 },
      { id: 'u2-4', title: 'Big leaps', kind: 'compare', gap: 4 },
    ],
  },
  {
    id: 'u3', title: 'Count the beats', desc: 'Listen to the drum and count the beats.', color: '#ff9600',
    lessons: [
      { id: 'u3-1', title: 'Two or three', kind: 'beats', min: 2, max: 3 },
      { id: 'u3-2', title: 'Up to four', kind: 'beats', min: 2, max: 4 },
      { id: 'u3-3', title: 'Up to five', kind: 'beats', min: 3, max: 5 },
    ],
  },
  {
    id: 'u4', title: 'Climb the scale', desc: 'Hear the start of the scale and guess the next note.', color: '#ce82ff',
    lessons: [
      { id: 'u4-1', title: 'First steps', kind: 'climb', min: 2, max: 3 },
      { id: 'u4-2', title: 'Keep climbing', kind: 'climb', min: 3, max: 5 },
      { id: 'u4-3', title: 'Almost home', kind: 'climb', min: 4, max: 6 },
    ],
  },
  {
    id: 'u5', title: 'Music theory 101', desc: 'Learn the basics of music notation and theory.', color: '#d946ef',
    lessons: [
      { id: 'u5-1', title: 'What are notes?', kind: 'theory', topic: 'notes', level: 1 },
      { id: 'u5-2', title: 'Intervals explained', kind: 'theory', topic: 'intervals', level: 1 },
      { id: 'u5-3', title: 'Major scale', kind: 'theory', topic: 'scale', level: 1 },
      { id: 'u5-4', title: 'Time signatures', kind: 'theory', topic: 'time', level: 1 },
    ],
  },
  {
    id: 'u6', title: 'Learn songs', desc: 'Master the melodies of famous songs.', color: '#f59e0b',
    lessons: [
      { id: 'u6-1', title: SONGS.twinkle.name, kind: 'song', song: 'twinkle' },
      { id: 'u6-2', title: SONGS.happy.name, kind: 'song', song: 'happy' },
      { id: 'u6-3', title: SONGS.mary.name, kind: 'song', song: 'mary' },
      { id: 'u6-4', title: SONGS.jingle.name, kind: 'song', song: 'jingle' },
    ],
  },
  {
    id: 'u7', title: 'Hindi Songs', desc: 'Learn popular Hindi melodies and Bollywood songs.', color: '#ec4899',
    lessons: [
      { id: 'u7-1', title: SONGS.chandamama.name, kind: 'song', song: 'chandamama' },
      { id: 'u7-2', title: SONGS.baabaa.name, kind: 'song', song: 'baabaa' },
      { id: 'u7-3', title: SONGS.mehendi.name, kind: 'song', song: 'mehendi' },
      { id: 'u7-4', title: SONGS.raga.name, kind: 'song', song: 'raga' },
    ],
  },
];
const ALL_LESSONS = UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unitId: u.id })));
const findLesson = (id) => ALL_LESSONS.find((l) => l.id === id);

// ---------- Badges ----------
const countDone = (s) => Object.keys(s.done).length;
const unitDone = (s, uid) => UNITS.find((u) => u.id === uid).lessons.every((l) => s.done[l.id]);
const BADGES = [
  { id: 'first', icon: '🎵', title: 'First Note', desc: 'Finish your first lesson', test: (s) => countDone(s) >= 1 },
  { id: 'five', icon: '🎼', title: 'Getting Going', desc: 'Finish 5 lessons', test: (s) => countDone(s) >= 5 },
  { id: 'perfect', icon: '💯', title: 'Perfect Ear', desc: 'Get 3 stars in a lesson', test: (s) => Object.values(s.done).includes(3) },
  { id: 'streak3', icon: '🔥', title: 'On Fire', desc: 'Practise 3 days in a row', test: (s) => s.streak >= 3 },
  { id: 'xp100', icon: '⭐', title: '100 XP Club', desc: 'Earn 100 XP', test: (s) => s.xp >= 100 },
  { id: 'unit1', icon: '🎹', title: 'Note Master', desc: 'Finish "Meet the notes"', test: (s) => unitDone(s, 'u1') },
  { id: 'unit4', icon: '🚀', title: 'Scale Climber', desc: 'Finish "Climb the scale"', test: (s) => unitDone(s, 'u4') },
  { id: 'unit5', icon: '📖', title: 'Theory Master', desc: 'Finish "Music theory 101"', test: (s) => unitDone(s, 'u5') },
  { id: 'unit6', icon: '🎶', title: 'Song Learner', desc: 'Finish "Learn songs"', test: (s) => unitDone(s, 'u6') },
  { id: 'unit7', icon: '🇮🇳', title: 'Hindi Melody Master', desc: 'Finish "Hindi Songs"', test: (s) => unitDone(s, 'u7') },
  { id: 'twinkle', icon: '⭐', title: 'Twinkle Master', desc: 'Perfect "Twinkle Twinkle Little Star"', test: (s) => s.done['u6-1'] === 3 },
  { id: 'happy', icon: '🎂', title: 'Birthday Champ', desc: 'Perfect "Happy Birthday"', test: (s) => s.done['u6-2'] === 3 },
  { id: 'daily7', icon: '📅', title: 'Week Warrior', desc: 'Complete 7 daily challenges', test: (s) => (s.dailyChallengeCount || 0) >= 7 },
];

// ---------- State (saved in this browser) ----------
const STORAGE_KEY = 'tunequest-v1';
let state = Object.assign(
  { xp: 0, streak: 0, lastDay: null, done: {}, badges: [], dailyChallenge: null, dailyChallengeDate: null, dailyChallengeDone: false, dailyChallengeCount: 0 },
  (() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; } })() || {}
);
const saveState = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

function generateDailyChallenge() {
  const today = dayString();
  if (state.dailyChallengeDate === today && state.dailyChallenge) return state.dailyChallenge;

  const allLessons = ALL_LESSONS;
  const randomLesson = pick(allLessons);

  state.dailyChallenge = randomLesson.id;
  state.dailyChallengeDate = today;
  state.dailyChallengeDone = false;
  saveState();
  return randomLesson.id;
}

const dayString = (d = new Date()) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
function touchStreak() {
  const today = dayString();
  if (state.lastDay === today) return;
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  state.streak = state.lastDay === dayString(yesterday) ? state.streak + 1 : 1;
  state.lastDay = today;
}
function checkBadges() {
  const unlocked = [];
  BADGES.forEach((b) => {
    if (!state.badges.includes(b.id) && b.test(state)) {
      state.badges.push(b.id);
      unlocked.push(b);
    }
  });
  return unlocked;
}
function updateStats() {
  $('#streak').textContent = `🔥 ${state.streak}`;
  $('#xp').textContent = `⭐ ${state.xp} XP`;
}

// ---------- Sound (Web Audio, no sound files needed) ----------
let audioCtx;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
let currentInstrument = 'piano';
const INSTRUMENTS = {
  piano: { name: '🎹 Piano', attack: 0.02, decay: 0.3, sustain: 0.7, release: 0.5 },
  violin: { name: '🎻 Violin', attack: 0.1, decay: 0.1, sustain: 0.9, release: 0.3 },
  flute: { name: '🪈 Flute', attack: 0.08, decay: 0.05, sustain: 0.8, release: 0.2 },
  bell: { name: '🔔 Bell', attack: 0.05, decay: 0.6, sustain: 0.4, release: 0.8 },
  synth: { name: '⚡ Synth', attack: 0.03, decay: 0.1, sustain: 0.9, release: 0.3 },
};

function tone(freq, when = 0, dur = 0.9, vol = 0.3, instrument = currentInstrument) {
  const ctx = getCtx();
  const t = ctx.currentTime + when;
  const master = ctx.createGain();
  master.connect(ctx.destination);

  const inst = INSTRUMENTS[instrument] || INSTRUMENTS.piano;

  // ADSR envelope
  const attack = inst.attack;
  const decay = inst.decay;
  const sustain = inst.sustain;
  const release = inst.release;

  master.gain.setValueAtTime(0.0001, t);
  master.gain.linearRampToValueAtTime(vol, t + attack);
  master.gain.linearRampToValueAtTime(vol * sustain, t + attack + decay);
  master.gain.setValueAtTime(vol * sustain, t + dur);
  master.gain.linearRampToValueAtTime(0.0001, t + dur + release);

  // Different waveforms for different instruments
  const waves = {
    piano: [[1, 'triangle', 1], [2, 'sine', 0.3]],
    violin: [[1, 'sine', 1], [2, 'sine', 0.4], [3, 'sine', 0.2]],
    flute: [[1, 'sine', 1], [2, 'sine', 0.1]],
    bell: [[1, 'sine', 1], [2, 'sine', 0.6], [3, 'sine', 0.3], [4, 'sine', 0.1]],
    synth: [[1, 'square', 0.8], [2, 'sine', 0.3]],
  };

  const waveList = waves[instrument] || waves.piano;
  waveList.forEach(([mult, type, amp]) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq * mult;
    g.gain.value = amp;
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + release);
  });
}
const playNote = (name, when = 0, instrument = currentInstrument) => tone(freqOf(name), when, 1.0, 0.3, instrument);
const playClick = (when = 0) => tone(900, when, 0.08, 0.3);
function playSequence(names, gap = 0.6) {
  names.forEach((n, i) => playNote(n, i * gap));
}
function playBeats(n, gap = 0.5) {
  for (let i = 0; i < n; i++) playClick(i * gap);
}
const playCorrect = () => { tone(523.25, 0, 0.3, 0.25); tone(659.25, 0.15, 0.5, 0.25); };
const playWrong = () => tone(180, 0, 0.35, 0.25);

// ---------- Random helpers ----------
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[randInt(0, arr.length - 1)];
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Question generators ----------
function makeQuestion(lesson) {
  switch (lesson.kind) {
    case 'identify': {
      const target = pick(lesson.pool);
      const others = shuffle(lesson.pool.filter((n) => n !== target)).slice(0, 3);
      return {
        prompt: 'Which note did you hear?',
        play: () => playNote(target),
        answer: target,
        options: shuffle([target, ...others]).map((v) => ({ label: v, value: v })),
      };
    }
    case 'compare': {
      const a = randInt(0, 6 - lesson.gap);
      const b = a + lesson.gap;
      const flip = Math.random() < 0.5;
      const firstIdx = flip ? b : a;
      const secondIdx = flip ? a : b;
      return {
        prompt: 'Which sound was higher?',
        play: () => playSequence([NOTES[firstIdx], NOTES[secondIdx]], 0.9),
        answer: secondIdx > firstIdx ? 'second' : 'first',
        options: [
          { label: 'First sound', value: 'first' },
          { label: 'Second sound', value: 'second' },
        ],
      };
    }
    case 'beats': {
      const n = randInt(lesson.min, lesson.max);
      const others = shuffle([...Array(lesson.max + 1)].map((_, i) => i + 1).filter((x) => x !== n)).slice(0, 3);
      return {
        prompt: 'How many beats did you hear?',
        play: () => playBeats(n),
        answer: n,
        options: shuffle([n, ...others]).map((v) => ({ label: String(v), value: v })),
      };
    }
    case 'climb': {
      const k = randInt(lesson.min, lesson.max);
      const target = NOTES[k];
      const others = shuffle(NOTES.filter((n) => n !== target)).slice(0, 3);
      return {
        prompt: 'What note comes next?',
        play: () => playSequence(NOTES.slice(0, k), 0.5),
        answer: target,
        reveal: () => playNote(target),
        options: shuffle([target, ...others]).map((v) => ({ label: v, value: v })),
      };
    }
    case 'theory': {
      const theories = [
        { q: 'What is the interval between C and E?', a: 'Third', opts: ['Second', 'Third', 'Fourth', 'Fifth'] },
        { q: 'How many notes are in a major scale?', a: '8', opts: ['5', '7', '8', '12'] },
        { q: 'What does 4/4 time mean?', a: '4 beats per measure', opts: ['3 beats per measure', '4 beats per measure', '8 beats per measure', '2 beats per measure'] },
        { q: 'What is the lowest note on a standard piano?', a: 'A0', opts: ['C0', 'A0', 'C1', 'E1'] },
        { q: 'How many semitones are in an octave?', a: '12', opts: ['8', '10', '12', '14'] },
        { q: 'What is the relative minor of C major?', a: 'A minor', opts: ['A minor', 'D minor', 'E minor', 'G minor'] },
        { q: 'Which note is one octave above middle C?', a: 'C5', opts: ['C4', 'C5', 'C6', 'D5'] },
        { q: 'What are the 12 chromatic notes called?', a: 'Semitones', opts: ['Tones', 'Octaves', 'Semitones', 'Intervals'] },
        { q: 'How many white keys are on a standard piano?', a: '52', opts: ['49', '52', '56', '60'] },
      ];
      const t = pick(theories);
      return {
        prompt: t.q,
        play: () => {},
        answer: t.a,
        options: shuffle(t.opts).map((v) => ({ label: v, value: v })),
      };
    }
    case 'song': {
      const song = SONGS[lesson.song];
      const idx = randInt(0, song.notes.length - 2);
      const playedNotes = song.notes.slice(0, idx + 1);
      const target = song.notes[idx + 1];
      const others = shuffle(NOTES.filter((n) => n !== target)).slice(0, 3);
      return {
        prompt: `Next note in "${song.name}"?`,
        play: () => playSequence(playedNotes, 0.5),
        answer: target,
        reveal: () => playNote(target),
        options: shuffle([target, ...others]).map((v) => ({ label: v, value: v })),
        songId: lesson.song,
        playedNotes: playedNotes,
      };
    }
  }
}

// ---------- Lesson flow ----------
let session = null; // { lesson, qs, i, correct, mistakes, lives, locked }

function startLesson(lesson) {
  session = {
    lesson,
    qs: Array.from({ length: QUESTIONS_PER_LESSON }, () => makeQuestion(lesson)),
    i: 0, correct: 0, mistakes: 0, lives: LIVES, locked: false,
  };
  document.body.classList.add('in-lesson');

  if (lesson.kind === 'song') {
    showSongModeSelect();
  } else {
    showQuestion();
  }
}

function showSongModeSelect() {
  app.innerHTML = `
    <div class="quiz-top">
      <button class="icon-btn" id="quit" aria-label="Quit lesson">✕</button>
      <div style="flex:1">Choose Mode</div>
      <div class="lives" style="visibility:hidden">❤️ 3</div>
    </div>

    <div class="mode-select">
      <div class="mode-select-content">
        <h2>How to Learn This Song?</h2>

        <div class="mode-card" id="notation-mode">
          <div class="mode-icon">📖</div>
          <div class="mode-info">
            <h3>Sheet Music Mode</h3>
            <p>Learn at your own pace with sheet music notation</p>
            <ul class="mode-features">
              <li>✓ View full notation</li>
              <li>✓ Click notes to hear</li>
              <li>✓ Take interactive quiz</li>
              <li>✓ No time pressure</li>
            </ul>
          </div>
        </div>

        <div class="mode-card" id="rhythm-mode">
          <div class="mode-icon">🎮</div>
          <div class="mode-info">
            <h3>Rhythm Game Mode</h3>
            <p>Play as a rhythm game with falling notes & lyrics</p>
            <ul class="mode-features">
              <li>✓ Tap notes with timing</li>
              <li>✓ Follow lyrics</li>
              <li>✓ Score & combo system</li>
              <li>✓ Fun & challenging!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;

  $('#quit').onclick = () => { if (confirm('Quit this lesson? Progress in it will be lost.')) exitLesson(); };
  $('#notation-mode').onclick = () => showSongNotation();
  $('#rhythm-mode').onclick = () => showTempoSelect();
}

let rhythmGameState = null;

function showTempoSelect() {
  app.innerHTML = `
    <div class="quiz-top">
      <button class="icon-btn" id="quit" aria-label="Quit lesson">✕</button>
      <div style="flex:1">Select Speed</div>
      <div class="lives" style="visibility:hidden">❤️ 3</div>
    </div>

    <div class="tempo-select">
      <h2>Choose Game Speed</h2>
      <p class="tempo-desc">Select a comfortable speed to start with</p>

      <div class="tempo-buttons">
        <button class="tempo-btn" data-tempo="0.5">🐢 Slow (50%)</button>
        <button class="tempo-btn" data-tempo="0.75">🚶 Slower (75%)</button>
        <button class="tempo-btn active" data-tempo="1">⚡ Normal (100%)</button>
        <button class="tempo-btn" data-tempo="1.25">🏃 Fast (125%)</button>
        <button class="tempo-btn" data-tempo="1.5">🚀 Faster (150%)</button>
      </div>

      <div class="tempo-info">
        <p>💡 <strong>Tip:</strong> Start slow and increase as you get better!</p>
      </div>
    </div>
  `;

  $('#quit').onclick = () => { if (confirm('Quit? Progress will be lost.')) exitLesson(); };

  document.querySelectorAll('.tempo-btn').forEach((btn) => {
    btn.onclick = () => {
      const tempo = parseFloat(btn.dataset.tempo);
      startRhythmGame(tempo);
    };
  });
}

function startRhythmGame(tempo = 1) {
  const song = SONGS[session.lesson.song];
  const noteGap = (song.noteGap || 0.5) / tempo;

  rhythmGameState = {
    song: song,
    notes: song.notes.map((n, i) => ({
      note: n,
      lyric: song.lyrics[i] || n,
      time: i * noteGap,
      hit: false,
      feedback: null,
    })),
    score: 0,
    combo: 0,
    maxCombo: 0,
    hitCount: 0,
    missCount: 0,
    startTime: null,
    gameActive: true,
    tempo: tempo,
    fallSpeed: 150 / tempo,
  };

  app.innerHTML = `
    <div class="rhythm-game">
      <div class="rhythm-top">
        <div class="rhythm-score">
          <div class="score-label">SCORE</div>
          <div class="score-value" id="score">0</div>
        </div>
        <div class="rhythm-info">
          <div>${session.lesson.song.toUpperCase()}</div>
        </div>
        <div class="rhythm-combo">
          <div class="combo-label">COMBO</div>
          <div class="combo-value" id="combo">0</div>
        </div>
      </div>

      <div class="rhythm-container">
        <div class="rhythm-track">
          <div id="notes-container"></div>
          <div class="tap-zone"></div>
        </div>
      </div>

      <div class="rhythm-lyrics">
        <div class="lyric-current" id="lyric-current">Get Ready...</div>
        <div class="lyric-next" id="lyric-next"></div>
      </div>

      <button class="icon-btn" id="quit-rhythm" aria-label="Quit">✕</button>
    </div>
  `;

  $('#quit-rhythm').onclick = () => { if (confirm('Quit? Progress will be lost.')) exitLesson(); };

  renderRhythmNotes();
  startRhythmTiming();
}

function renderRhythmNotes() {
  const container = $('#notes-container');
  rhythmGameState.notes.forEach((noteData, idx) => {
    const noteEl = document.createElement('div');
    noteEl.className = 'rhythm-note';
    noteEl.dataset.idx = idx;
    noteEl.style.setProperty('--k', NOTE_COLORS[noteData.note[0]]);
    noteEl.textContent = noteData.note[0];
    noteEl.dataset.noteTime = noteData.time;
    container.appendChild(noteEl);
  });
}

function startRhythmTiming() {
  rhythmGameState.startTime = Date.now();

  const NOTE_LEAD_TIME = 3;
  const FALL_HEIGHT = 350;

  const updateGame = () => {
    if (!rhythmGameState.gameActive) return;

    const elapsed = (Date.now() - rhythmGameState.startTime) / 1000;
    const container = $('#notes-container');

    let closestNoteIdx = -1;
    let closestTime = Infinity;

    rhythmGameState.notes.forEach((noteData, idx) => {
      const noteEl = container.querySelector(`[data-idx="${idx}"]`);
      if (!noteEl) return;

      const timeUntilHit = noteData.time - elapsed;

      // Find closest upcoming note for lyrics display
      if (timeUntilHit > -0.5 && timeUntilHit < closestTime) {
        closestTime = timeUntilHit;
        closestNoteIdx = idx;
      }

      if (timeUntilHit > NOTE_LEAD_TIME) {
        noteEl.style.opacity = '0';
        noteEl.style.transform = `translateY(-400px)`;
      } else if (timeUntilHit < -0.8) {
        noteEl.style.opacity = '0';
      } else {
        const normalizedTime = (NOTE_LEAD_TIME - timeUntilHit) / NOTE_LEAD_TIME;
        const offset = -FALL_HEIGHT + (normalizedTime * FALL_HEIGHT);
        noteEl.style.opacity = '1';
        noteEl.style.transform = `translateY(${offset}px)`;
      }

      if (timeUntilHit < -0.8 && !noteData.hit && !noteData.feedback) {
        noteData.feedback = 'miss';
        rhythmGameState.combo = 0;
        rhythmGameState.missCount++;
        updateDisplay();
      }
    });

    // Update lyrics display with current note and next lyric
    if (closestNoteIdx >= 0) {
      const current = rhythmGameState.notes[closestNoteIdx];
      const next = closestNoteIdx + 1 < rhythmGameState.notes.length ? rhythmGameState.notes[closestNoteIdx + 1] : null;

      const lyricCurrent = $('#lyric-current');
      const lyricNext = $('#lyric-next');

      if (lyricCurrent) {
        lyricCurrent.innerHTML = `<strong>${current.note}</strong> <em>${current.lyric}</em>`;
      }
      if (lyricNext && next) {
        lyricNext.textContent = `Next: ${next.lyric}`;
      }
    }

    const lastNoteTime = rhythmGameState.notes[rhythmGameState.notes.length - 1].time;
    if (elapsed < lastNoteTime + 1.5) {
      requestAnimationFrame(updateGame);
    } else {
      finishRhythmGame();
    }
  };

  document.addEventListener('click', (e) => handleRhythmTap(e));
  updateGame();
}

function handleRhythmTap(e) {
  if (!rhythmGameState?.gameActive) return;
  if (e.target.closest('.rhythm-note')) {
    const noteEl = e.target.closest('.rhythm-note');
    const idx = parseInt(noteEl.dataset.idx);
    const noteData = rhythmGameState.notes[idx];

    if (noteData.hit || noteData.feedback) return;

    const elapsed = (Date.now() - rhythmGameState.startTime) / 1000;
    const timeDiff = Math.abs(noteData.time - elapsed);

    let feedback = 'miss';
    let points = 0;

    if (timeDiff < 0.1) {
      feedback = 'perfect';
      points = 100;
      playCorrect();
    } else if (timeDiff < 0.2) {
      feedback = 'good';
      points = 50;
      playNote(noteData.note, 0, currentInstrument);
    } else if (timeDiff < 0.4) {
      feedback = 'ok';
      points = 25;
    } else {
      feedback = 'miss';
      points = 0;
      playWrong();
    }

    noteData.hit = true;
    noteData.feedback = feedback;
    rhythmGameState.score += points;

    if (feedback !== 'miss') {
      rhythmGameState.combo++;
      rhythmGameState.hitCount++;
      rhythmGameState.maxCombo = Math.max(rhythmGameState.maxCombo, rhythmGameState.combo);
    } else {
      rhythmGameState.combo = 0;
      rhythmGameState.missCount++;
    }

    noteEl.classList.add(`feedback-${feedback}`);
    updateDisplay();
  }
}

function updateDisplay() {
  $('#score').textContent = rhythmGameState.score;
  $('#combo').textContent = rhythmGameState.combo;
}

function finishRhythmGame() {
  rhythmGameState.gameActive = false;

  const accuracy = rhythmGameState.hitCount / rhythmGameState.notes.length;
  const stars = accuracy >= 0.95 ? 3 : accuracy >= 0.8 ? 2 : accuracy >= 0.6 ? 1 : 0;

  session.correct = rhythmGameState.hitCount;
  session.mistakes = rhythmGameState.missCount;

  const accuracyPct = Math.round(accuracy * 100);

  app.innerHTML = `
    <section class="results">
      <div class="big">🎮</div>
      <h2>Game Over!</h2>
      <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div>
      <div class="result-stats">
        <div class="stat">
          <div class="stat-label">Score</div>
          <div class="stat-value">${rhythmGameState.score}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Accuracy</div>
          <div class="stat-value">${accuracyPct}%</div>
        </div>
        <div class="stat">
          <div class="stat-label">Max Combo</div>
          <div class="stat-value">${rhythmGameState.maxCombo}x</div>
        </div>
      </div>
      <p class="result-detail">${rhythmGameState.hitCount}/${rhythmGameState.notes.length} notes hit correctly</p>
      <div class="result-buttons">
        <button class="btn secondary" id="retry">🔄 Retry Game</button>
        <button class="btn" id="done">Continue Learning</button>
      </div>
    </section>`;

  $('#retry').onclick = () => showTempoSelect();
  $('#done').onclick = () => finishLesson();
}

function showSongNotation() {
  const song = SONGS[session.lesson.song];
  app.innerHTML = `
    <div class="quiz-top">
      <button class="icon-btn" id="quit" aria-label="Quit lesson">✕</button>
      <div style="flex:1">Learn the notes</div>
      <div class="lives">❤️ ${session.lives}</div>
    </div>

    <div class="notation-view">
      <div class="song-header">
        <div class="song-title-large">${song.icon} ${song.name}</div>
        <div class="song-info-line">
          <span class="info-badge" style="--c:var(--${song.difficulty === 'Easy' ? 'green' : song.difficulty === 'Medium' ? 'orange' : 'red'})">
            ${song.difficulty}
          </span>
          <span class="info-detail">🎼 ${song.key}</span>
          <span class="info-detail">♪ ${song.bpm} BPM</span>
        </div>
        <p class="song-description">${song.description}</p>
      </div>

      <div class="full-staff">
        <div class="staff">
          <div class="staff-line"></div>
          <div class="staff-line"></div>
          <div class="staff-line"></div>
          <div class="staff-line"></div>
          <div class="staff-line"></div>
          <div class="notes-container">
            ${song.notes.map((note, i) => {
              const pos = NOTES.indexOf(note);
              const top = (4 - pos) * 12;
              return `<div class="notation-note" data-note="${note}" style="left: ${i * 60 + 30}px; top: ${top}px;" title="${note}">
                <div class="note-head">●</div>
                <div class="note-label">${note}</div>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="notation-tips">
        <p>✨ <strong>Tips:</strong> Click any note to hear it individually. Watch the colors!</p>
      </div>

      <div class="notation-controls">
        <button class="btn secondary" id="play-all">▶ Listen to full song</button>
        <button class="btn" id="start-lesson">Begin learning →</button>
      </div>
    </div>`;

  $('#quit').onclick = () => { if (confirm('Quit this lesson? Progress in it will be lost.')) exitLesson(); };
  $('#play-all').onclick = () => playSequence(song.notes, 0.5);
  $('#start-lesson').onclick = () => showQuestion();

  document.querySelectorAll('.notation-note').forEach((el) => {
    el.onclick = (e) => { e.stopPropagation(); playNote(el.dataset.note); };
  });
}

function exitLesson() {
  session = null;
  document.body.classList.remove('in-lesson');
  go('learn');
}

function showQuestion() {
  const q = session.qs[session.i];
  const pct = (session.i / session.qs.length) * 100;
  const isSong = session.lesson.kind === 'song';
  const songSheet = isSong ? renderSongSheet(session.lesson.song, q) : '';

  app.innerHTML = `
    <div class="quiz-top">
      <button class="icon-btn" id="quit" aria-label="Quit lesson">✕</button>
      <div class="progress"><div style="width:${pct}%"></div></div>
      <div class="lives">❤️ ${session.lives}</div>
    </div>
    ${songSheet}
    <div class="question">
      <h3>${q.prompt}</h3>
      <button class="listen" id="listen" aria-label="Play sound">🔊</button>
    </div>
    <div class="options">
      ${q.options.map((o, idx) => `<button class="opt" data-idx="${idx}">${o.label}</button>`).join('')}
    </div>
    <div id="fb"></div>`;

  $('#quit').onclick = () => { if (confirm('Quit this lesson? Progress in it will be lost.')) exitLesson(); };
  $('#listen').onclick = () => q.play();
  document.querySelectorAll('.opt').forEach((b) => {
    b.onclick = () => answer(Number(b.dataset.idx));
  });
  document.querySelectorAll('.note-dot').forEach((el) => {
    el.onclick = (e) => { e.stopPropagation(); playNote(el.dataset.note); };
  });
  q.play();
}

function renderSongSheet(songId, q) {
  if (!q.playedNotes || !q.songId) return '';

  const song = SONGS[q.songId];
  const playedNotes = q.playedNotes;

  // Map western notes to Indian classical notation
  const indianNotation = {
    'C': 'Sa', 'D': 'Re', 'E': 'Ga', 'F': 'Ma', 'G': 'Pa', 'A': 'Dha', 'B': 'Ni', 'C5': 'Sa'
  };

  return `
    <div class="song-sheet-improved">
      <div class="notation-container">
        <div class="notation-header">
          <h3>${song.name}</h3>
          <p class="notation-hint">Click any note to hear it 🔊</p>
        </div>

        <div class="notation-table">
          <div class="notation-row">
            <div class="notation-label">Lyrics:</div>
            <div class="notation-content">
              ${playedNotes.map((note, i) => `
                <div class="notation-cell lyric-cell">
                  ${song.lyrics[i] || ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="notation-row">
            <div class="notation-label">Western:</div>
            <div class="notation-content">
              ${playedNotes.map((note, i) => `
                <div class="notation-cell western-cell" data-note="${note}" title="Click to play">
                  <strong>${note[0]}</strong>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="notation-row">
            <div class="notation-label">Indian:</div>
            <div class="notation-content">
              ${playedNotes.map((note, i) => `
                <div class="notation-cell indian-cell">
                  <em>${indianNotation[note] || note}</em>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

function answer(idx) {
  if (session.locked) return;
  session.locked = true;
  const q = session.qs[session.i];
  const ok = q.options[idx].value === q.answer;

  document.querySelectorAll('.opt').forEach((b) => {
    b.disabled = true;
    const value = q.options[Number(b.dataset.idx)].value;
    if (value === q.answer) b.classList.add('correct');
    else if (Number(b.dataset.idx) === idx) b.classList.add('wrong');
  });

  if (ok) { session.correct++; playCorrect(); }
  else { session.lives--; session.mistakes++; playWrong(); }
  if (q.reveal) setTimeout(q.reveal, 450);

  const answerLabel = q.options.find((o) => o.value === q.answer).label;
  const outOfLives = session.lives === 0;
  const last = session.i === session.qs.length - 1;
  const btnText = outOfLives ? 'See results' : last ? 'Finish' : 'Continue';
  const cheer = ['Nice!', 'Great ear!', 'You got it!', 'Awesome!'][randInt(0, 3)];

  $('#fb').innerHTML = `
    <div class="feedback ${ok ? 'good' : 'bad'}">
      <p>${ok ? '🎉 ' + cheer : '😬 Not quite — the answer was ' + answerLabel}</p>
      <button class="btn" id="next">${btnText}</button>
    </div>`;
  $('#next').onclick = nextQuestion;
}

function nextQuestion() {
  session.locked = false;
  session.i++;
  if (session.lives === 0 || session.i >= session.qs.length) finishLesson();
  else showQuestion();
}

function finishLesson() {
  const { lesson, correct, mistakes, lives } = session;
  const passed = lives > 0;
  const perfect = passed && mistakes === 0;
  const stars = passed ? (perfect ? 3 : mistakes === 1 ? 2 : 1) : 0;

  let xpGained = 0;
  let dailyBonus = 0;
  let unlocked = [];
  if (passed) {
    const firstTime = !state.done[lesson.id];
    const full = correct * 10 + 20 + (perfect ? 20 : 0);
    xpGained = firstTime ? full : 5;

    // Daily challenge bonus
    if (state.dailyChallenge === lesson.id && !state.dailyChallengeDone) {
      dailyBonus = 50;
      state.dailyChallengeDone = true;
      state.dailyChallengeCount = (state.dailyChallengeCount || 0) + 1;
    }

    state.done[lesson.id] = Math.max(state.done[lesson.id] || 0, stars);
    state.xp += xpGained + dailyBonus;
    touchStreak();
    unlocked = checkBadges();
    saveState();
    playCorrect();
  }
  updateStats();

  const dailyBonusText = dailyBonus > 0 ? `<p class="daily-bonus">🎯 Daily Challenge Complete! +${dailyBonus} XP bonus</p>` : '';
  app.innerHTML = `
    <section class="results">
      <div class="big">${passed ? '🏆' : '💔'}</div>
      <h2>${passed ? 'Lesson complete!' : 'Out of hearts'}</h2>
      <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p>${correct}/${QUESTIONS_PER_LESSON} correct · +${xpGained + dailyBonus} XP</p>
      ${dailyBonusText}
      ${unlocked.map((b) => `
        <div class="card">${b.icon} <strong>Badge unlocked: ${b.title}</strong><br><span class="muted">${b.desc}</span></div>`).join('')}
      ${passed ? '' : '<p class="muted">No worries, you can try again any time.</p>'}
      <button class="btn" id="done">${passed ? 'Continue' : 'Try again'}</button>
    </section>`;

  $('#done').onclick = () => {
    if (passed) exitLesson();
    else { document.body.classList.remove('in-lesson'); startLesson(lesson); }
  };
}

// ---------- Screens ----------
function renderLearn() {
  let html = '';
  let flatIndex = 0;
  UNITS.forEach((u, ui) => {
    html += `
      <div class="unit-head" style="--c:${u.color}">
        <h2>${ICONS[u.lessons[0]?.kind] || '📚'} Unit ${ui + 1}: ${u.title}</h2>
        <p>${u.desc}</p>
      </div>`;

    // Check if this is a song unit
    if (u.lessons[0]?.kind === 'song') {
      html += '<div class="songs-grid">';
      u.lessons.forEach((l) => {
        const song = SONGS[l.song];
        const done = state.done[l.id];
        const stars = done || 0;
        const difficulty = song.difficulty || 'Medium';
        const diffColor = difficulty === 'Easy' ? 'var(--green)' : difficulty === 'Medium' ? 'var(--orange)' : 'var(--red)';

        html += `
          <div class="song-card ${done ? 'completed' : ''}" data-id="${l.id}">
            <div class="song-icon">${song.icon}</div>
            <div class="song-content">
              <h3>${song.name}</h3>
              <p class="song-desc">${song.description}</p>
              <div class="song-meta">
                <span class="meta-item">🎵 ${song.noteCount} notes</span>
                <span class="meta-item">🎼 ${song.key}</span>
                <span class="meta-item">♪ ${song.bpm} BPM</span>
              </div>
              <div class="song-difficulty" style="--diff:${diffColor}">
                ${difficulty}
              </div>
            </div>
            <div class="song-progress">
              ${done ? `<div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div>` : '<div class="not-started">Not Started</div>'}
            </div>
          </div>
        `;
      });
      html += '</div>';
    } else {
      html += '<div class="path">';
      u.lessons.forEach((l) => {
        const unlocked = true;
        const done = !!state.done[l.id];
        html += `
          <button class="node ${done ? 'done' : ''} ${unlocked ? '' : 'locked'}"
                  style="--c:${u.color}" data-id="${l.id}" aria-label="${l.title}">
            ${unlocked ? ICONS[l.kind] : '🔒'}
          </button>
          <div class="node-label">${l.title}</div>`;
        flatIndex++;
      });
      html += '</div>';
    }
  });

  app.innerHTML = `<h1 class="page-title">Your Learning Path</h1><p class="muted">Complete lessons to earn XP and unlock badges!</p>${html}`;

  // Regular lesson nodes
  document.querySelectorAll('.node:not(.locked)').forEach((btn) => {
    btn.onclick = () => startLesson(findLesson(btn.dataset.id));
  });

  // Song cards
  document.querySelectorAll('.song-card').forEach((card) => {
    card.onclick = () => startLesson(findLesson(card.dataset.id));
  });
}

let pianoOctave = 0;
function renderPiano() {
  app.innerHTML = `
    <h1 class="page-title">🎹 Piano Keyboard</h1>

    <div class="piano-header">
      <div class="instrument-selector">
        <label>Instrument:</label>
        <div class="instrument-buttons">
          ${Object.entries(INSTRUMENTS).map(([id, inst]) =>
            `<button class="instrument-btn ${currentInstrument === id ? 'active' : ''}" data-inst="${id}">${inst.name}</button>`
          ).join('')}
        </div>
      </div>
    </div>

    <p class="piano-note">🎵 Tap any key to play. The small number on octave 4 is your finger — thumb is 1!</p>

    <div class="full-keyboard-container">
      <div class="keyboard-wrapper">
        <div class="full-keyboard">
          ${PIANO_KEYS.map((n, idx) => {
            const baseNote = n[0];
            const octaveNum = parseInt(n.slice(1)) || 4;
            const isC = baseNote === 'C' && idx > 0;
            const octaveLabel = isC ? `<div class="octave-label">Octave ${octaveNum}</div>` : '';
            return octaveLabel + `
              <button class="full-key" data-n="${n}" style="--k:${NOTE_COLORS[baseNote]}" title="${n}">
                <span class="key-label">${baseNote}<sub>${octaveNum}</sub></span>
                ${octaveNum === 4 ? `<span class="key-finger">${FINGERS[baseNote]}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="scale-reference">
      <div class="scale-info">
        <h3>📊 Available Range</h3>
        <p class="range-text">3 Octaves: C3 to C6 (22 keys)</p>
        <div class="scale-notes">
          ${NOTES.map(n =>
            `<span class="scale-note-ref" style="--k:${NOTE_COLORS[n]}" title="${NOTE_COLOR_NAMES[n]} · ${FINGER_NAMES[FINGERS[n]]}">${n}</span>`
          ).join('')}
        </div>
      </div>
    </div>

    <div class="piano-controls">
      <button class="btn secondary" id="scale">▶ Play Full Scale (C4)</button>
      <button class="btn secondary" id="arpeggio">▶ Play Chord</button>
      <button class="btn secondary" id="tune">🎵 Tuning (A)</button>
    </div>

    <div class="tips-section">
      <h3>💡 Tips</h3>
      <ul>
        <li>Try different <strong>instruments</strong> for unique sounds</li>
        <li>Scroll left/right to see all notes</li>
        <li>Experiment with <strong>high notes</strong> (octave 5-6)</li>
        <li>Learn melodies from your <strong>lessons</strong>!</li>
      </ul>
    </div>
  `;

  // Instrument selector
  document.querySelectorAll('.instrument-btn').forEach((btn) => {
    btn.onclick = () => {
      currentInstrument = btn.dataset.inst;
      document.querySelectorAll('.instrument-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  });

  // Piano keys
  document.querySelectorAll('.full-key').forEach((el) => {
    el.addEventListener('pointerdown', () => {
      playNote(el.dataset.n, 0, currentInstrument);
      el.classList.add('lit');
      setTimeout(() => el.classList.remove('lit'), 150);
    });
  });

  // Control buttons
  $('#scale').onclick = () => playSequence(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], 0.3);
  $('#arpeggio').onclick = () => playSequence(['C4', 'E4', 'G4', 'C5'], 0.4);
  $('#tune').onclick = () => playNote('A4', 0, currentInstrument);
}

function renderDashboard() {
  generateDailyChallenge();
  const dailyLesson = findLesson(state.dailyChallenge);
  const totalLessons = countDone(state);
  const totalLessonsAvailable = ALL_LESSONS.length;
  const progressPct = Math.round((totalLessons / totalLessonsAvailable) * 100);

  // Calculate accuracy (average stars)
  const allStars = Object.values(state.done);
  const avgAccuracy = allStars.length > 0 ? Math.round((allStars.reduce((a, b) => a + b, 0) / (allStars.length * 3)) * 100) : 0;

  // Weak areas (lessons with 1 star or not done)
  const weakAreas = ALL_LESSONS.filter(l => !state.done[l.id] || state.done[l.id] < 2).slice(0, 3);

  app.innerHTML = `
    <h1 class="page-title">Your Progress</h1>

    <div class="dashboard-grid">
      <div class="stat-card">
        <div class="stat-value">${totalLessons}</div>
        <div class="stat-label">Lessons Done</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${state.xp}</div>
        <div class="stat-label">Total XP</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${state.streak}</div>
        <div class="stat-label">Day Streak 🔥</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${avgAccuracy}%</div>
        <div class="stat-label">Accuracy</div>
      </div>
    </div>

    <div class="dashboard-section">
      <h3>📈 Overall Progress</h3>
      <div class="progress-bar-container">
        <div class="progress-bar" style="width: ${progressPct}%"></div>
      </div>
      <p class="progress-text">${totalLessons}/${totalLessonsAvailable} lessons completed (${progressPct}%)</p>
    </div>

    <div class="dashboard-section">
      <h3>🎯 Daily Challenge</h3>
      ${dailyLesson ? `
        <div class="daily-challenge-card ${state.dailyChallengeDone ? 'completed' : ''}">
          <div class="challenge-status">${state.dailyChallengeDone ? '✅ Done' : '📌 Today'}</div>
          <div class="challenge-content">
            <p class="challenge-title">${dailyLesson.title}</p>
            <p class="challenge-reward">${state.dailyChallengeDone ? '+ 50 XP earned' : '+ 50 XP bonus'}</p>
          </div>
        </div>
      ` : ''}
    </div>

    <div class="dashboard-section">
      <h3>📚 Progress by Unit</h3>
      ${UNITS.map(u => {
        const unitLessons = u.lessons.filter(l => !!state.done[l.id]);
        const unitProgress = Math.round((unitLessons.length / u.lessons.length) * 100);
        return `
          <div class="unit-progress">
            <div class="unit-name">${u.title}</div>
            <div class="unit-bar"><div style="width: ${unitProgress}%"></div></div>
            <div class="unit-pct">${unitLessons.length}/${u.lessons.length}</div>
          </div>
        `;
      }).join('')}
    </div>

    ${weakAreas.length > 0 ? `
      <div class="dashboard-section">
        <h3>💪 Areas to Practice</h3>
        ${weakAreas.map(l => `
          <div class="weak-area">
            <span>${l.title}</span>
            <span class="weak-status">${state.done[l.id] ? '1 ⭐' : 'Not started'}</span>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="dashboard-section">
      <h3>🏅 Badges — ${state.badges.length} of ${BADGES.length}</h3>
      ${BADGES.map((b) => {
        const got = state.badges.includes(b.id);
        return `<div class="badge ${got ? '' : 'locked'}">
          <div class="icon">${got ? b.icon : '🔒'}</div>
          <div><h4>${b.title}</h4><p>${b.desc}</p></div>
        </div>`;
      }).join('')}
    </div>

    <div class="dashboard-section muted">
      <p>Last activity: ${state.lastDay || 'Never'}</p>
    </div>
  `;
}

// ---------- Songbook (ages 4–7) ----------
let songbookView = { id: null, instrument: 'piano', tempo: 1 };
let playbackTimers = [];

function stopPlayback() {
  playbackTimers.forEach(clearTimeout);
  playbackTimers = [];
  document.querySelectorAll('.cell.active').forEach((el) => el.classList.remove('active'));
}
const later = (fn, ms) => playbackTimers.push(setTimeout(fn, ms));

function renderSongbook() {
  stopPlayback();
  songbookView.id = null;
  app.innerHTML = `
    <h1 class="page-title">🎵 Our Songbook</h1>
    <p class="muted big-sub">Pick a song. Every dot is a colour on your keyboard!</p>
    <div class="kid-song-grid">
      ${Object.values(KID_SONGS).map((s) => {
        const noteTotal = s.lines.reduce((n, l) => n + l.cells.length, 0);
        const chords = [...new Set(s.lines.flatMap((l) => l.cells.map((c) => c.chord)).filter(Boolean))];
        return `<button class="kid-song-card" data-song="${s.id}">
          <span class="kid-song-icon">${s.icon}</span>
          <span class="kid-song-body">
            <span class="kid-song-name">${s.name}</span>
            <span class="kid-song-meta">${noteTotal} dots · ${chords.length} chord${chords.length === 1 ? '' : 's'}</span>
          </span>
          <span class="kid-song-chords">
            ${chords.map((ch) => `<i style="--k:${CHORDS[ch].color}"></i>`).join('')}
          </span>
        </button>`;
      }).join('')}
    </div>

    <div class="sticker-legend">
      <h3>🎹 Your sticker colours</h3>
      <div class="legend-row">
        ${NOTES.slice(0, 6).map((n) => `
          <div class="legend-item">
            <span class="dot" style="--k:${NOTE_COLORS[n]}"><b>${n}</b><i>${FINGERS[n]}</i></span>
            <span class="legend-name">${NOTE_COLOR_NAMES[n]}</span>
            <span class="legend-finger">${FINGER_NAMES[FINGERS[n]]}</span>
          </div>`).join('')}
      </div>
      <p class="legend-tip">The small number is which finger to use. Thumb is 1!</p>
    </div>`;

  document.querySelectorAll('.kid-song-card').forEach((b) => {
    b.onclick = () => openKidSong(b.dataset.song);
  });
}

function openKidSong(id) {
  stopPlayback();
  songbookView.id = id;
  const song = KID_SONGS[id];
  const isGuitar = songbookView.instrument === 'guitar';

  app.innerHTML = `
    <div class="kid-song-top">
      <button class="icon-btn big-back" id="back">←</button>
      <div class="kid-song-title">${song.icon} ${song.name}</div>
    </div>

    <div class="kid-toolbar">
      <div class="seg" id="instrument-seg">
        <button data-inst="piano" class="${isGuitar ? '' : 'on'}">🎹 Piano</button>
        <button data-inst="guitar" class="${isGuitar ? 'on' : ''}">🎸 Guitar</button>
      </div>
      <div class="seg" id="tempo-seg">
        <button data-tempo="0.6" class="${songbookView.tempo === 0.6 ? 'on' : ''}">🐢</button>
        <button data-tempo="0.8" class="${songbookView.tempo === 0.8 ? 'on' : ''}">🚶</button>
        <button data-tempo="1" class="${songbookView.tempo === 1 ? 'on' : ''}">🐇</button>
      </div>
    </div>

    <p class="kid-tip">💡 ${isGuitar ? song.strum : song.tip}</p>

    ${isGuitar ? renderChordKey(song) : ''}

    <div class="kid-lines">
      ${song.lines.map((line, li) => `
        ${line.section ? `<div class="kid-section">${line.section}</div>` : ''}
        <div class="kid-line" data-line="${li}">
          <button class="line-play" data-line="${li}" aria-label="Play this line">▶</button>
          <div class="cells">
            ${line.cells.map((c, ci) => renderCell(c, li, ci, isGuitar)).join('')}
          </div>
        </div>`).join('')}
    </div>

    <div class="kid-actions">
      <button class="btn" id="play-song">▶ Play the whole song</button>
      <button class="btn secondary" id="stop-song">■ Stop</button>
    </div>`;

  $('#back').onclick = () => renderSongbook();
  $('#play-song').onclick = () => playKidSong(song);
  $('#stop-song').onclick = () => stopPlayback();

  document.querySelectorAll('#instrument-seg button').forEach((b) => {
    b.onclick = () => { songbookView.instrument = b.dataset.inst; openKidSong(id); };
  });
  document.querySelectorAll('#tempo-seg button').forEach((b) => {
    b.onclick = () => { songbookView.tempo = parseFloat(b.dataset.tempo); openKidSong(id); };
  });
  document.querySelectorAll('.line-play').forEach((b) => {
    b.onclick = () => playKidLine(song, Number(b.dataset.line));
  });
  document.querySelectorAll('.cell').forEach((el) => {
    el.onclick = () => {
      playNote(el.dataset.note, 0, currentInstrument);
      el.classList.add('poke');
      setTimeout(() => el.classList.remove('poke'), 220);
    };
  });
}

function renderCell(c, li, ci, isGuitar) {
  const letter = c.note[0];
  const held = c.syl === '–';
  const chordBadge = isGuitar && c.chord
    ? `<span class="chord-badge" style="--k:${CHORDS[c.chord].color}">${c.chord}</span>`
    : '';
  return `<div class="cell ${held ? 'held' : ''}" data-note="${c.note}" data-line="${li}" data-cell="${ci}">
    ${chordBadge}
    <span class="dot" style="--k:${NOTE_COLORS[letter]}"><b>${letter}</b><i>${FINGERS[letter]}</i></span>
    <span class="syl">${c.syl}</span>
  </div>`;
}

function renderChordKey(song) {
  const used = [...new Set(song.lines.flatMap((l) => l.cells.map((c) => c.chord)).filter(Boolean))];
  return `<div class="chord-key">
    <h3>🎸 Chords in this song</h3>
    <div class="chord-key-row">
      ${used.map((ch) => `
        <div class="chord-key-item">
          <span class="chord-badge big" style="--k:${CHORDS[ch].color}">${ch}</span>
          <span class="chord-key-spot">${CHORDS[ch].spot}</span>
        </div>`).join('')}
    </div>
    <p class="legend-tip">Strum only the bottom 3 thin strings (G, B, e).</p>
  </div>`;
}

function beatMs(song) {
  return (60000 / song.bpm) / songbookView.tempo;
}

function playKidLine(song, li, countIn = true) {
  stopPlayback();
  const step = beatMs(song);
  const cells = song.lines[li].cells;
  const startAfter = countIn ? runCountIn(song, 4) : 0;
  cells.forEach((c, ci) => {
    later(() => {
      playNote(c.note, 0, currentInstrument);
      highlightCell(li, ci);
    }, startAfter + ci * step);
  });
  later(stopPlayback, startAfter + cells.length * step + 400);
}

function playKidSong(song) {
  stopPlayback();
  const step = beatMs(song);
  let t = runCountIn(song, song.beats);
  song.lines.forEach((line, li) => {
    line.cells.forEach((c, ci) => {
      const at = t + ci * step;
      later(() => {
        playNote(c.note, 0, currentInstrument);
        highlightCell(li, ci);
      }, at);
    });
    t += line.cells.length * step + step; // a breath between lines
  });
  later(stopPlayback, t + 400);
}

function runCountIn(song, beats) {
  const step = beatMs(song);
  for (let i = 0; i < beats; i++) {
    later(() => { playClick(); flashCountIn(beats - i); }, i * step);
  }
  return beats * step;
}

function flashCountIn(n) {
  let el = $('#count-in');
  if (!el) {
    el = document.createElement('div');
    el.id = 'count-in';
    el.className = 'count-in';
    document.body.appendChild(el);
  }
  el.textContent = n;
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
  later(() => el.remove(), 600);
}

function highlightCell(li, ci) {
  document.querySelectorAll('.cell.active').forEach((el) => el.classList.remove('active'));
  const el = document.querySelector(`.cell[data-line="${li}"][data-cell="${ci}"]`);
  if (!el) return;
  el.classList.add('active');
  el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
}

// ---------- Rhythm trainer ----------
let rhythm = null;

function renderRhythm() {
  stopPlayback();
  stopRhythm();
  app.innerHTML = `
    <h1 class="page-title">🥁 Rhythm Time</h1>
    <p class="muted big-sub">Feel the beat with your hands and your feet!</p>
    <div class="rhythm-modes">
      <button class="rmode" data-mode="beat">
        <span class="rmode-icon">👏</span>
        <span><b>Steady Beat</b><i>Tap along with the drum. Keep it even!</i></span>
      </button>
      <button class="rmode" data-mode="echo">
        <span class="rmode-icon">🔁</span>
        <span><b>Echo Me</b><i>I clap a pattern. You clap it back.</i></span>
      </button>
      <button class="rmode" data-mode="length">
        <span class="rmode-icon">🐛</span>
        <span><b>Long or Short</b><i>Is that a short "ta" or a long "ta-aa"?</i></span>
      </button>
    </div>`;

  document.querySelectorAll('.rmode').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.mode === 'beat') startSteadyBeat();
      if (b.dataset.mode === 'echo') startEcho();
      if (b.dataset.mode === 'length') startLongShort();
    };
  });
}

function stopRhythm() {
  if (rhythm?.timers) rhythm.timers.forEach(clearTimeout);
  if (rhythm?.raf) cancelAnimationFrame(rhythm.raf);
  rhythm = null;
}

function rhythmShell(title, body) {
  app.innerHTML = `
    <div class="kid-song-top">
      <button class="icon-btn big-back" id="r-back">←</button>
      <div class="kid-song-title">${title}</div>
    </div>
    ${body}`;
  $('#r-back').onclick = () => renderRhythm();
}

// --- Steady beat: metronome you tap along with ---
function startSteadyBeat(bpm = 80) {
  stopRhythm();
  const BARS = 4, BEATS = 4;
  rhythm = { timers: [], bpm, total: BARS * BEATS, started: null, taps: 0, good: 0 };

  rhythmShell('👏 Steady Beat', `
    <div class="beat-tempo">
      <button class="seg-btn" data-bpm="60">🐢 Slow</button>
      <button class="seg-btn on" data-bpm="80">🚶 Walk</button>
      <button class="seg-btn" data-bpm="110">🐇 Quick</button>
    </div>
    <div class="beat-dots" id="beat-dots">
      ${Array.from({ length: BEATS }, (_, i) => `<div class="beat-dot" data-b="${i}">${i + 1}</div>`).join('')}
    </div>
    <div class="beat-readout"><span id="beat-msg">Tap the big button on every drum hit</span></div>
    <button class="tap-pad" id="tap-pad">TAP</button>
    <div class="beat-score">Great taps: <b id="beat-good">0</b> / <span id="beat-total">${BARS * BEATS}</span></div>
  `);

  document.querySelectorAll('.seg-btn').forEach((b) => {
    b.onclick = () => startSteadyBeat(Number(b.dataset.bpm));
  });
  if (bpm !== 80) {
    document.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('on', Number(b.dataset.bpm) === bpm));
  }

  const step = 60000 / bpm;
  const pad = $('#tap-pad');
  rhythm.started = performance.now() + 600;

  for (let i = 0; i < BARS * BEATS; i++) {
    const at = 600 + i * step;
    rhythm.timers.push(setTimeout(() => {
      playClick();
      const dots = document.querySelectorAll('.beat-dot');
      dots.forEach((d) => d.classList.remove('on'));
      const dot = dots[i % BEATS];
      if (dot) dot.classList.add('on');
    }, at));
  }
  rhythm.timers.push(setTimeout(() => finishSteadyBeat(), 600 + BARS * BEATS * step + step));

  pad.onpointerdown = () => {
    if (!rhythm) return;
    const now = performance.now();
    const elapsed = now - rhythm.started;
    const off = Math.abs(elapsed - Math.round(elapsed / step) * step);
    rhythm.taps++;
    const msg = $('#beat-msg');
    pad.classList.remove('hit-great', 'hit-ok', 'hit-miss');
    if (off < step * 0.15) {
      rhythm.good++; pad.classList.add('hit-great'); msg.textContent = '🌟 Perfect!'; playCorrect();
    } else if (off < step * 0.3) {
      rhythm.good++; pad.classList.add('hit-ok'); msg.textContent = '👍 Nice!';
    } else {
      pad.classList.add('hit-miss'); msg.textContent = '🙂 Keep listening…';
    }
    $('#beat-good').textContent = rhythm.good;
    setTimeout(() => pad.classList.remove('hit-great', 'hit-ok', 'hit-miss'), 200);
  };
}

function finishSteadyBeat() {
  if (!rhythm) return;
  const { good, total } = rhythm;
  const pct = Math.round((good / total) * 100);
  const stars = pct >= 80 ? 3 : pct >= 55 ? 2 : pct >= 30 ? 1 : 0;
  awardRhythm(stars, 'Steady Beat', `${good} of ${total} taps on the beat`);
}

// --- Echo: hear a pattern, tap it back ---
function startEcho(round = 1) {
  stopRhythm();
  const bpm = 80, step = 60000 / bpm;
  const len = Math.min(3 + round, 6);
  const pattern = Array.from({ length: len }, (_, i) => (i === 0 ? 1 : (Math.random() < 0.7 ? 1 : 0)));
  rhythm = { timers: [], pattern, step, taps: [], round, phase: 'listen' };

  rhythmShell('🔁 Echo Me', `
    <div class="echo-round">Round ${round}</div>
    <div class="echo-pattern" id="echo-pattern">
      ${pattern.map((p, i) => `<div class="echo-cell ${p ? 'clap' : 'rest'}" data-i="${i}">${p ? '👏' : '🤫'}</div>`).join('')}
    </div>
    <div class="beat-readout"><span id="echo-msg">Listen first…</span></div>
    <button class="tap-pad" id="tap-pad" disabled>TAP</button>
    <button class="btn secondary" id="echo-replay">🔊 Play it again</button>
  `);

  const playPattern = () => {
    rhythm.phase = 'listen';
    $('#tap-pad').disabled = true;
    $('#echo-msg').textContent = 'Listen first…';
    pattern.forEach((p, i) => {
      rhythm.timers.push(setTimeout(() => {
        const cell = document.querySelector(`.echo-cell[data-i="${i}"]`);
        if (cell) { cell.classList.add('on'); setTimeout(() => cell.classList.remove('on'), step * 0.6); }
        if (p) playClick();
      }, i * step));
    });
    rhythm.timers.push(setTimeout(() => {
      rhythm.phase = 'tap';
      rhythm.taps = [];
      rhythm.tapStart = performance.now();
      $('#tap-pad').disabled = false;
      $('#echo-msg').textContent = 'Your turn — clap it back!';
      // Judge anyway if they stop short, so the round can never stall.
      rhythm.timers.push(setTimeout(() => {
        if (rhythm?.phase === 'tap') judgeEcho();
      }, len * step + 2500));
    }, len * step + 600));
  };

  $('#echo-replay').onclick = playPattern;
  $('#tap-pad').onpointerdown = () => {
    if (!rhythm || rhythm.phase !== 'tap') return;
    playClick();
    rhythm.taps.push(performance.now() - rhythm.tapStart);
    const expected = pattern.filter(Boolean).length;
    if (rhythm.taps.length >= expected) setTimeout(judgeEcho, 400);
  };

  playPattern();
}

function judgeEcho() {
  if (!rhythm || rhythm.phase !== 'tap') return;
  rhythm.phase = 'judging';
  const { pattern, step, taps, round } = rhythm;
  const wanted = pattern.map((p, i) => (p ? i * step : null)).filter((v) => v !== null);
  const offsets = wanted.map((w, i) => Math.abs((taps[i] ?? 1e9) - w));
  const close = offsets.filter((o) => o < step * 0.45).length;
  const msg = $('#echo-msg');

  if (close === wanted.length) {
    msg.textContent = '🎉 You got it!';
    playCorrect();
    if (round >= 4) return awardRhythm(3, 'Echo Me', 'You echoed every pattern!');
    rhythm.timers.push(setTimeout(() => startEcho(round + 1), 1200));
  } else {
    msg.textContent = `🙂 ${close} of ${wanted.length} — try that one again`;
    playWrong();
    rhythm.timers.push(setTimeout(() => startEcho(round), 1400));
  }
}

// --- Long or short ---
function startLongShort(score = 0, asked = 0) {
  stopRhythm();
  rhythm = { timers: [] };
  const isLong = Math.random() < 0.5;

  rhythmShell('🐛 Long or Short', `
    <div class="ls-progress">Question ${asked + 1} of 6 · ⭐ ${score}</div>
    <button class="listen big" id="ls-play">🔊</button>
    <p class="ls-hint">A short sound is <b>ta</b>. A long sound is <b>ta-aa</b>.</p>
    <div class="ls-options">
      <button class="ls-opt" data-v="short">🐜<span>Short — ta</span></button>
      <button class="ls-opt" data-v="long">🐛<span>Long — ta-aa</span></button>
    </div>
    <div class="beat-readout"><span id="ls-msg"></span></div>
  `);

  const play = () => tone(440, 0, isLong ? 0.9 : 0.18, 0.3);
  $('#ls-play').onclick = play;
  rhythm.timers.push(setTimeout(play, 300));

  document.querySelectorAll('.ls-opt').forEach((b) => {
    b.onclick = () => {
      const right = (b.dataset.v === 'long') === isLong;
      $('#ls-msg').textContent = right ? '🌟 Yes!' : (isLong ? 'That one was long 🐛' : 'That one was short 🐜');
      right ? playCorrect() : playWrong();
      document.querySelectorAll('.ls-opt').forEach((x) => (x.disabled = true));
      b.classList.add(right ? 'right' : 'wrong');
      const next = score + (right ? 1 : 0);
      rhythm.timers.push(setTimeout(() => {
        if (asked + 1 >= 6) awardRhythm(next >= 5 ? 3 : next >= 4 ? 2 : next >= 2 ? 1 : 0, 'Long or Short', `${next} of 6 correct`);
        else startLongShort(next, asked + 1);
      }, 1100));
    };
  });
}

function awardRhythm(stars, title, detail) {
  stopRhythm();
  const xp = stars * 10;
  state.xp += xp;
  touchStreak();
  const unlocked = checkBadges();
  saveState();
  updateStats();

  app.innerHTML = `
    <section class="results">
      <div class="big">${stars >= 2 ? '🎉' : '💪'}</div>
      <h2>${title}</h2>
      <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p class="result-detail">${detail}</p>
      <p class="result-detail">+${xp} XP</p>
      ${unlocked.map((b) => `<div class="badge"><div class="icon">${b.icon}</div><div><h4>${b.title}</h4><p>${b.desc}</p></div></div>`).join('')}
      <div class="result-buttons">
        <button class="btn" id="again">🔄 Play again</button>
        <button class="btn secondary" id="back-rhythm">Back to Rhythm</button>
      </div>
    </section>`;
  $('#again').onclick = () => {
    if (title.includes('Steady')) startSteadyBeat();
    else if (title.includes('Echo')) startEcho();
    else startLongShort();
  };
  $('#back-rhythm').onclick = () => renderRhythm();
}

// ---------- Navigation ----------
function go(tab) {
  stopPlayback();
  stopRhythm();
  document.querySelectorAll('.tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  if (tab === 'songbook') renderSongbook();
  if (tab === 'rhythm') renderRhythm();
  if (tab === 'learn') renderLearn();
  if (tab === 'piano') renderPiano();
  if (tab === 'dashboard') renderDashboard();
  window.scrollTo(0, 0);
}

document.querySelectorAll('.tabbar button').forEach((btn) => {
  btn.onclick = () => go(btn.dataset.tab);
});

// Click handler for notation cells (song sheet)
document.addEventListener('click', (e) => {
  if (e.target.closest('.western-cell')) {
    const cell = e.target.closest('.western-cell');
    const note = cell.dataset.note;
    if (note) playNote(note, 0, currentInstrument);
  }
});

updateStats();
go('songbook');

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
