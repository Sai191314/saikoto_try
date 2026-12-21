const fs = require('fs');

const html = fs.readFileSync('explore.html', 'utf8');

console.log('--- explore.html Validation ---');
console.log('File size:', html.length);
console.log('has loc-photo-gallery:', html.includes('loc-photo-gallery'));
console.log('has data-count="3":', html.includes('data-count="3"'));
console.log('has data-count="4":', html.includes('data-count="4"'));
console.log('has data-count="5":', html.includes('data-count="5"'));
console.log('has switchLocPhoto:', html.includes('function switchLocPhoto'));
console.log('has SVG map intact:', html.includes('id="japanMapSvg"'));
console.log('has markers intact:', html.includes('function renderMapMarkers'));
console.log('has selectLocation intact:', html.includes('function selectLocation'));
console.log('has mobile_nav intact:', html.includes('mobile_nav.js'));
console.log('has sensei_assistant intact:', html.includes('sensei_assistant.js'));

// Test JS syntax by extracting scripts
const scriptRegex = /<script>([\s\S]*?)<\/script>/g;
let match;
let count = 0;
while ((match = scriptRegex.exec(html)) !== null) {
    count++;
    try {
        new Function(match[1]);
        console.log('Inline script #' + count + ' parsed successfully without any syntax errors!');
    } catch (e) {
        console.error('Syntax error in inline script #' + count + ':', e.message);
    }
}
