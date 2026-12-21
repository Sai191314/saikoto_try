const fs = require('fs');

// 1. Update jlpt-study.html
let studyHtml = fs.readFileSync('jlpt-study.html', 'utf8');
studyHtml = studyHtml
  .replace(/<small>140 Actions & Conjugations<\/small>/g, '<small>157 Actions & Conjugations</small>')
  .replace(/<small>140 Actions &amp; Conjugations<\/small>/g, '<small>157 Actions &amp; Conjugations</small>')
  .replace(/126 action verbs categorized by Group 1/g, '157 action verbs categorized by Group 1')
  .replace(/id="progLabelVerbs">0 \/ 126 Mastered<\/span>/g, 'id="progLabelVerbs">0 / 157 Mastered</span>')
  .replace(/All Verbs \(126\)/g, 'All Verbs (157)')
  .replace(/id="verbsCountBadge">140 Verbs<\/span>/g, 'id="verbsCountBadge">157 Verbs</span>');
fs.writeFileSync('jlpt-study.html', studyHtml, 'utf8');

// 2. Update assets/jlpt_study.js
let studyJs = fs.readFileSync('assets/jlpt_study.js', 'utf8');
studyJs = studyJs
  .replace(/\* 2\. Verbs \(140 Actions & Conjugations\)/g, '* 2. Verbs (157 Actions & Conjugations)')
  .replace(/\/\/ 2\. Verbs \(126\)/g, '// 2. Verbs (157)')
  .replace(/const verbCount = verbsList\.length \|\| 126;/g, 'const verbCount = verbsList.length || 157;');
fs.writeFileSync('assets/jlpt_study.js', studyJs, 'utf8');

// 3. Update assets/mobile_nav.js
let mobileJs = fs.readFileSync('assets/mobile_nav.js', 'utf8');
mobileJs = mobileJs.replace(/<span class="mobile-sublink-meta">126 Actions<\/span>/g, '<span class="mobile-sublink-meta">157 Actions</span>');
fs.writeFileSync('assets/mobile_nav.js', mobileJs, 'utf8');

// 4. Update dropdowns in other HTML files
const otherFiles = ['index.html', 'about.html', 'animated-tutorials.html', 'curriculum.html', 'explore.html', 'hiragana.html', 'kanji.html', 'katakana.html', 'practice.html', 'vocabulary.html'];
otherFiles.forEach(f => {
  if (!fs.existsSync(f)) return;
  let content = fs.readFileSync(f, 'utf8');
  content = content
    .replace(/<small>140 Actions & Conjugations<\/small>/g, '<small>157 Actions & Conjugations</small>')
    .replace(/<small>140 Actions &amp; Conjugations<\/small>/g, '<small>157 Actions &amp; Conjugations</small>');
  fs.writeFileSync(f, content, 'utf8');
});

console.log('Successfully updated verb count badges and labels to 157 across all files!');
