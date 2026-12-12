// Renders the ARAM "A" icon (same drawing as public/favicon.svg) to PNG/ICO files in public/.
// No dependencies: shapes are drawn with distance tests and 4x4 supersampling.
//   node scripts/make-icons.cjs
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const NAVY = [0x0f, 0x2a, 0x4d], WHITE = [255, 255, 255], BLUE = [0x5a, 0xa2, 0xff];
const STROKE = 3; // half of stroke-width 6, in the 64x64 viewBox

const segDist = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};
const insideRoundRect = (x, y, r) => {
  if (r <= 0) return x >= 0 && x <= 64 && y >= 0 && y <= 64;
  const cx = Math.max(r, Math.min(64 - r, x)), cy = Math.max(r, Math.min(64 - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
};
// Colour (or null for transparent) of a point in viewBox units.
const colourAt = (x, y, radius) => {
  if (!insideRoundRect(x, y, radius)) return null;
  if (segDist(x, y, 24, 37, 40, 37) <= STROKE) return BLUE;
  if (segDist(x, y, 18, 50, 32, 13) <= STROKE || segDist(x, y, 32, 13, 46, 50) <= STROKE) return WHITE;
  return NAVY;
};

function render(size, radius) {
  const S = 4, px = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const c = colourAt(((x + (sx + 0.5) / S) * 64) / size, ((y + (sy + 0.5) / S) * 64) / size, radius);
      if (c) { r += c[0]; g += c[1]; b += c[2]; a++; }
    }
    const i = (y * size + x) * 4;
    if (a) { px[i] = r / a; px[i + 1] = g / a; px[i + 2] = b / a; px[i + 3] = (255 * a) / (S * S); }
  }
  return px;
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
function png(size, radius) {
  const px = render(size, radius);
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// ICO that stores PNG images (supported by every current browser).
function ico(images) {
  const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length; const dir = [];
  for (const { size, data } of images) {
    const e = Buffer.alloc(16); e[0] = size % 256; e[1] = size % 256; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12); offset += data.length; dir.push(e);
  }
  return Buffer.concat([head, ...dir, ...images.map((i) => i.data)]);
}

const out = path.join(__dirname, '..', 'public');
// Square icons for iOS / Android: the system applies its own rounded mask.
fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), png(180, 0));
fs.writeFileSync(path.join(out, 'icon-192.png'), png(192, 0));
fs.writeFileSync(path.join(out, 'icon-512.png'), png(512, 0));
fs.writeFileSync(path.join(out, 'favicon.ico'), ico([{ size: 16, data: png(16, 14) }, { size: 32, data: png(32, 14) }, { size: 48, data: png(48, 14) }]));
console.log('icons written to', out);
