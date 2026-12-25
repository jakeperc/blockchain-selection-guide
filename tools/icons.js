#!/usr/bin/env node
/**
 * Enterprise Blockchain Selection Guide — icon generator
 * -----------------------------------------------------------------------------
 * Draws the favicon set straight into dist/ at build time. No dependencies, no
 * binary assets in the repo: the mark is pure geometry, so it is cheaper to
 * regenerate it than to store it.
 *
 * The mark is a 2x2 dot grid on the accent blue, ramping bright to dim along
 * the diagonal — the same "strength of fit" language the Fit Matrix uses.
 *
 *   node tools/icons.js       write icons into dist/
 *
 * Emits: favicon.ico (16+32), apple-touch-icon.png (180, full-bleed for the
 * mask iOS applies), icon-192.png, icon-512.png.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ACCENT_TOP = [0x3B, 0x6C, 0xEB];   // lighter blue, top of the plate
const ACCENT_BOT = [0x1E, 0x47, 0xBC];   // deeper blue, bottom
const DOT_ALPHA = [1.0, 0.78, 0.55, 0.30]; // TL, TR, BL, BR

/* ---------------------------------------------------------------- PNG ---- */

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

/** rgba: Uint8Array of w*h*4, non-premultiplied. */
function encodePNG(w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride)
      .copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 6;   // colour type: RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ---------------------------------------------------------------- ICO ---- */
/* PNG-in-ICO. Understood by every browser still worth shipping to. */
function encodeICO(pngs) {
  const dir = Buffer.alloc(6 + 16 * pngs.length);
  dir.writeUInt16LE(0, 0);
  dir.writeUInt16LE(1, 2);            // 1 = icon
  dir.writeUInt16LE(pngs.length, 4);
  let offset = dir.length;
  pngs.forEach((p, i) => {
    const e = 6 + i * 16;
    dir[e] = p.size >= 256 ? 0 : p.size;
    dir[e + 1] = p.size >= 256 ? 0 : p.size;
    dir[e + 2] = 0;                   // palette entries
    dir[e + 3] = 0;                   // reserved
    dir.writeUInt16LE(1, e + 4);      // colour planes
    dir.writeUInt16LE(32, e + 6);     // bits per pixel
    dir.writeUInt32LE(p.data.length, e + 8);
    dir.writeUInt32LE(offset, e + 12);
    offset += p.data.length;
  });
  return Buffer.concat([dir, ...pngs.map((p) => p.data)]);
}

/* -------------------------------------------------------------- draw ---- */

/** Signed-distance helpers, evaluated per sub-sample. */
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

function inRoundRect(x, y, w, h, r) {
  if (x < 0 || y < 0 || x > w || y > h) return false;
  const cx = Math.min(Math.max(x, r), w - r);
  const cy = Math.min(Math.max(y, r), h - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1e-9;
}

/**
 * @param {number} size    edge length in px
 * @param {number} radius  corner radius as a fraction of size (0 = square)
 * @param {number} SS      supersampling factor per axis
 */
function drawMark(size, radius, SS = 4) {
  const out = new Uint8Array(size * size * 4);
  const r = radius * size;
  const pad = 0.17 * size;
  const dotR = 0.1475 * size;
  const c1 = pad + dotR;
  const c2 = size - c1;
  const dots = [
    [c1, c1, DOT_ALPHA[0]],
    [c2, c1, DOT_ALPHA[1]],
    [c1, c2, DOT_ALPHA[2]],
    [c2, c2, DOT_ALPHA[3]],
  ];
  const step = 1 / SS;
  const samples = SS * SS;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let rSum = 0, gSum = 0, bSum = 0, aSum = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = px + (sx + 0.5) * step;
          const y = py + (sy + 0.5) * step;
          if (!inRoundRect(x, y, size, size, r)) continue;

          // plate: vertical gradient
          const t = y / size;
          let cr = ACCENT_TOP[0] + (ACCENT_BOT[0] - ACCENT_TOP[0]) * t;
          let cg = ACCENT_TOP[1] + (ACCENT_BOT[1] - ACCENT_TOP[1]) * t;
          let cb = ACCENT_TOP[2] + (ACCENT_BOT[2] - ACCENT_TOP[2]) * t;

          // dots composited over the plate
          for (const [cx, cy, alpha] of dots) {
            if (!inCircle(x, y, cx, cy, dotR)) continue;
            cr += (255 - cr) * alpha;
            cg += (255 - cg) * alpha;
            cb += (255 - cb) * alpha;
            break;
          }
          rSum += cr; gSum += cg; bSum += cb; aSum += 1;
        }
      }
      const i = (py * size + px) * 4;
      if (aSum === 0) continue;                 // fully outside the plate
      out[i] = Math.round(rSum / aSum);
      out[i + 1] = Math.round(gSum / aSum);
      out[i + 2] = Math.round(bSum / aSum);
      out[i + 3] = Math.round((aSum / samples) * 255);
    }
  }
  return encodePNG(size, size, out);
}

/* --------------------------------------------------------------- SVG ---- */
/* Vector twin of the raster mark. Inlined into <head> as a data URI so the
   tab icon is sharp at any density and costs zero requests. */
function markSVG() {
  const pad = 17, dotR = 14.75, c1 = pad + dotR, c2 = 100 - c1;
  const dot = (cx, cy, a) => `<circle cx="${cx}" cy="${cy}" r="${dotR}" fill="#fff" opacity="${a}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">`
    + `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0" stop-color="#3B6CEB"/><stop offset="1" stop-color="#1E47BC"/>`
    + `</linearGradient></defs>`
    + `<rect width="100" height="100" rx="22" fill="url(#g)"/>`
    + dot(c1, c1, DOT_ALPHA[0]) + dot(c2, c1, DOT_ALPHA[1])
    + dot(c1, c2, DOT_ALPHA[2]) + dot(c2, c2, DOT_ALPHA[3])
    + `</svg>`;
}

/** Percent-encoded for use in a `url()` / href data URI. */
function markSVGDataURI() {
  const svg = markSVG()
    .replace(/#/g, '%23')
    .replace(/"/g, "'")
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E');
  return `data:image/svg+xml,${svg}`;
}

/* ------------------------------------------------------------- write ---- */

function writeIcons(dist) {
  fs.mkdirSync(dist, { recursive: true });
  const w = (name, buf) => { fs.writeFileSync(path.join(dist, name), buf); return buf.length; };

  const files = [
    ['favicon.ico', encodeICO([
      { size: 16, data: drawMark(16, 0.22, 8) },
      { size: 32, data: drawMark(32, 0.22, 8) },
      { size: 48, data: drawMark(48, 0.22, 6) },
    ])],
    ['favicon.svg', Buffer.from(markSVG(), 'utf8')],
    // iOS applies its own mask — hand it a full-bleed square.
    ['apple-touch-icon.png', drawMark(180, 0, 4)],
    ['icon-192.png', drawMark(192, 0.22, 4)],
    ['icon-512.png', drawMark(512, 0.22, 3)],
  ];
  return files.map(([name, buf]) => ({ name, bytes: w(name, buf) }));
}

module.exports = { writeIcons, markSVGDataURI, markSVG, encodePNG };

if (require.main === module) {
  const out = writeIcons(path.join(__dirname, '..', 'dist'));
  out.forEach((f) => console.log(`  ${f.name.padEnd(22)} ${(f.bytes / 1024).toFixed(1)} KB`));
}
