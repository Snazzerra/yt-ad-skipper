const { createCanvas } = require('canvas');
const fs = require('fs');

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const r = size * 0.12;

  // Background
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#1a1a1a');
  grad.addColorStop(1, '#0d0d0d');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fill();

  // Red play triangle
  const pad = size * 0.22;
  ctx.fillStyle = '#ff4444';
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(size - pad * 0.7, size / 2);
  ctx.lineTo(pad, size - pad);
  ctx.closePath();
  ctx.fill();

  // Skip double-bar
  const barW = size * 0.06;
  const barH = size * 0.42;
  const barX = size - pad * 0.7 - barW * 0.5;
  const barY = (size - barH) / 2;
  ctx.fillStyle = '#ff4444';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillRect(barX + barW * 2, barY, barW, barH);

  return canvas.toBuffer('image/png');
}

try {
  [16, 48, 128].forEach(size => {
    const buf = generateIcon(size);
    fs.writeFileSync(`icons/icon${size}.png`, buf);
    console.log(`Generated icon${size}.png`);
  });
} catch(e) {
  console.log('canvas not available, will use fallback');
}
