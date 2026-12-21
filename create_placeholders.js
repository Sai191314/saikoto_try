/**
 * Creates placeholder SVG images for all 10 Japan locations
 * Run: node create_placeholders.js
 */
const fs = require('fs');
const path = require('path');

const locations = [
    { id: 'sapporo', name: 'Sapporo', ja: '札幌', emoji: '🏔️', color1: '#1a2f4a', color2: '#0d1b2e' },
    { id: 'tokyo', name: 'Tokyo', ja: '東京', emoji: '🏙️', color1: '#1a1a3a', color2: '#0d0d1e' },
    { id: 'yokohama', name: 'Yokohama', ja: '横浜', emoji: '⚓', color1: '#1a2a3a', color2: '#0d1520' },
    { id: 'nagoya', name: 'Nagoya', ja: '名古屋', emoji: '🏯', color1: '#2a1a1a', color2: '#1e0d0d' },
    { id: 'kyoto', name: 'Kyoto', ja: '京都', emoji: '⛩️', color1: '#2a1a2a', color2: '#1e0d1e' },
    { id: 'osaka', name: 'Osaka', ja: '大阪', emoji: '🍜', color1: '#2a1a0d', color2: '#1e0d08' },
    { id: 'nara', name: 'Nara', ja: '奈良', emoji: '🦌', color1: '#1a2a1a', color2: '#0d1e0d' },
    { id: 'hiroshima', name: 'Hiroshima', ja: '広島', emoji: '🕊️', color1: '#1a1a2a', color2: '#0d0d20' },
    { id: 'fukuoka', name: 'Fukuoka', ja: '福岡', emoji: '🍜', color1: '#2a1500', color2: '#1e0f00' },
    { id: 'okinawa', name: 'Okinawa', ja: '沖縄', emoji: '🌊', color1: '#00182a', color2: '#000d1e' },
];

const outDir = path.join(__dirname, 'images', 'explore');

locations.forEach(loc => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${loc.color1};stop-opacity:1"/>
      <stop offset="100%" style="stop-color:${loc.color2};stop-opacity:1"/>
    </linearGradient>
    <filter id="blur">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2"/>
    </filter>
  </defs>
  <!-- Background -->
  <rect width="800" height="450" fill="url(#bg)"/>
  <!-- Subtle texture circles -->
  <circle cx="650" cy="80" r="200" fill="rgba(255,107,157,0.06)" filter="url(#blur)"/>
  <circle cx="150" cy="370" r="180" fill="rgba(229,185,90,0.05)" filter="url(#blur)"/>
  <!-- Center emoji -->
  <text x="400" y="200" font-size="100" text-anchor="middle" dominant-baseline="central" opacity="0.35">${loc.emoji}</text>
  <!-- Japanese name -->
  <text x="400" y="270" font-family="serif" font-size="52" font-weight="bold" fill="rgba(255,255,255,0.7)" text-anchor="middle" dominant-baseline="central">${loc.ja}</text>
  <!-- English name -->
  <text x="400" y="340" font-family="sans-serif" font-size="22" font-weight="600" fill="rgba(255,107,157,0.8)" text-anchor="middle" letter-spacing="4">${loc.name.toUpperCase()}</text>
  <!-- Placeholder label -->
  <text x="400" y="395" font-family="sans-serif" font-size="13" fill="rgba(255,255,255,0.3)" text-anchor="middle">Add photo: images/explore/${loc.id}.webp</text>
</svg>`;

    const filePath = path.join(outDir, `${loc.id}.svg`);
    fs.writeFileSync(filePath, svg, 'utf8');
    console.log(`✓ Created placeholder: ${loc.id}.svg`);
});

console.log('\nAll 10 placeholder SVGs created in images/explore/');
console.log('Replace with real .webp photos using the same filenames.');
