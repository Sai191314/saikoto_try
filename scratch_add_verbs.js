const fs = require('fs');
const path = require('path');
const v = require(path.resolve(process.cwd(), 'assets/vocab_n5.js'));

// The 15 verbs to add
const newVerbsList = [
  { kanji: '送る', furigana: 'おくる', romaji: 'okuru', meaning: 'to send', category: 'Verb' },
  { kanji: '急ぐ', furigana: 'いそぐ', romaji: 'isogu', meaning: 'to hurry', category: 'Verb' },
  { kanji: '探す', furigana: 'さがす', romaji: 'sagasu', meaning: 'to search, to look for', category: 'Verb' },
  { kanji: 'もらう', furigana: 'もらう', romaji: 'morau', meaning: 'to receive', category: 'Verb' },
  { kanji: '思う', furigana: 'おもう', romaji: 'omou', meaning: 'to think', category: 'Verb' },
  { kanji: '手伝う', furigana: 'てつだう', romaji: 'tetsudau', meaning: 'to help, to assist', category: 'Verb' },
  { kanji: '払う', furigana: 'はらう', romaji: 'harau', meaning: 'to pay', category: 'Verb' },
  { kanji: '決まる', furigana: 'きまる', romaji: 'kimaru', meaning: 'to be decided', category: 'Verb' },
  { kanji: 'いる', furigana: 'いる', romaji: 'iru', meaning: 'to exist (living things), to be', category: 'Verb' },
  { kanji: '始める', furigana: 'はじめる', romaji: 'hajimeru', meaning: 'to begin, to start', category: 'Verb' },
  { kanji: 'やめる', furigana: 'やめる', romaji: 'yameru', meaning: 'to stop, to quit', category: 'Verb' },
  { kanji: '考える', furigana: 'かんがえる', romaji: 'kangaeru', meaning: 'to think, to consider', category: 'Verb' },
  { kanji: '調べる', furigana: 'しらべる', romaji: 'shiraberu', meaning: 'to investigate, to check', category: 'Verb' },
  { kanji: '足りる', furigana: 'たりる', romaji: 'tariru', meaning: 'to be enough, to suffice', category: 'Verb' },
  { kanji: '生きる', furigana: 'いきる', romaji: 'ikiru', meaning: 'to live, to exist', category: 'Verb' }
];

let nextId = Math.max(...v.map(x => x.id)) + 1;

newVerbsList.forEach(item => {
  item.id = nextId++;
  v.push(item);
});

// Also fix id 71 (居る) and id 528 (始まる) to have category: 'Verb'
const item71 = v.find(x => x.id === 71);
if (item71) item71.category = 'Verb';

const item528 = v.find(x => x.id === 528);
if (item528) item528.category = 'Verb';

console.log('New total verbs:', v.filter(x => x.category === 'Verb').length);
console.log('New total vocab entries:', v.length);

// Write back to assets/vocab_n5.js formatted cleanly
const outputCode = `/**
 * JLPT N5 Complete Vocabulary List (${v.length} words)
 * Extracted from SaiKoto JLPT N5 Professional Study Edition
 */
const jlptN5Vocab = ${JSON.stringify(v, null, 2)};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = jlptN5Vocab;
}
`;

fs.writeFileSync('assets/vocab_n5.js', outputCode, 'utf8');
console.log('Successfully updated assets/vocab_n5.js');
