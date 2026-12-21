const fs = require('fs');
let src = fs.readFileSync('assets/japan_locations.js', 'utf8');

const oldField = `        image: "images/explore/nara.webp",`;
const newField = `        image: "images/explore/nara.jpg",
        images: [
            { src: "images/explore/nara.jpg",   caption: "Kasuga Taisha — sacred deer among ancient stone lanterns" },
            { src: "images/explore/nara_2.jpg",  caption: "Todai-ji Temple — the world's largest wooden structure" },
            { src: "images/explore/nara_3.jpg",  caption: "Isuien Garden — exquisite traditional strolling garden" },
            { src: "images/explore/nara_4.jpg",  caption: "Nara Deer Park — feeding the gentle sacred deer" }
        ],`;

if (!src.includes(oldField)) {
    console.error('ERROR: target string not found. Check formatting.');
    process.exit(1);
}

src = src.replace(oldField, newField);
fs.writeFileSync('assets/japan_locations.js', src, 'utf8');
console.log('Updated nara location with images array');

// Verify
delete require.cache[require.resolve('./assets/japan_locations.js')];
const mod = require('./assets/japan_locations.js');
const nara = mod.japanLocations.find(l => l.id === 'nara');
console.log('nara.image:', nara.image);
console.log('nara.images count:', nara.images.length);
nara.images.forEach(i => console.log(' -', i.src));
