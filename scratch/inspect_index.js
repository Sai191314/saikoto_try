const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const lines = indexHtml.split('\n');
lines.forEach((l, i) => {
    if (l.includes('vocabulary.html') || l.includes('JLPT N5 Vocab') || l.includes('N5 Vocab')) {
        console.log(`${i+1}: ${l.trim()}`);
    }
});
