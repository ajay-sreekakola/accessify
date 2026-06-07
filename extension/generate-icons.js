#!/usr/bin/env node
// Run: node generate-icons.js
// Generates PNG icons for the browser extension using canvas (if available)
// Otherwise creates minimal valid PNG files

const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir);

// Minimal 1x1 valid PNG (placeholder) — replace with real icons before publishing
// Real icons should be 16x16, 32x32, 48x48, 128x128 with the Accessify logo
const SIZES = [16, 32, 48, 128];

// Create SVG icons that Chrome can use as fallback
SIZES.forEach(size => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7c6ef9"/>
      <stop offset="100%" stop-color="#4ecdc4"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#g)"/>
  <text x="${size/2}" y="${size * 0.72}" font-family="Arial" font-weight="900" 
        font-size="${size * 0.55}" fill="white" text-anchor="middle">A</text>
</svg>`;
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), svg);
  console.log(`Created icon${size}.svg`);
});

console.log('\n✅ SVG icons created in /icons/');
console.log('📌 For production, convert to PNG using:');
console.log('   npx svgexport icons/icon128.svg icons/icon128.png 128:128');
console.log('   (or use any SVG-to-PNG converter)');
console.log('\nNote: Chrome MV3 supports PNG. Add PNG conversion before publishing to store.');
