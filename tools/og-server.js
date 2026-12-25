#!/usr/bin/env node
/**
 * Enterprise Blockchain Selection Guide — Open Graph card generator
 * -----------------------------------------------------------------------------
 * The share card needs real typography, and there is no font rasteriser in a
 * zero-dependency Node build. So the drawing happens in a browser canvas
 * (tools/og-card.html, which loads the same webfonts the site uses) and posts
 * the PNG back here to be written to disk.
 *
 *   npm run og      serve, then open http://localhost:4321 — the page draws the
 *                   card, POSTs it, and reports the byte count it wrote.
 *
 * Output: src/static/og-image.png, copied into dist/ by build.js. It is a
 * committed asset — only regenerate it when the card design or copy changes.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.OG_PORT) || 4321;
const CARD = path.join(__dirname, 'og-card.html');
const OUT = path.join(__dirname, '..', 'src', 'static', 'og-image.png');

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/save') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      // Cheap sanity check: refuse to write anything that is not a PNG.
      const isPNG = buf.length > 8 && buf.readUInt32BE(0) === 0x89504e47;
      if (!isPNG) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('not a PNG — nothing written');
        return;
      }
      fs.mkdirSync(path.dirname(OUT), { recursive: true });
      fs.writeFileSync(OUT, buf);
      const msg = `wrote src/static/og-image.png — ${(buf.length / 1024).toFixed(1)} KB`;
      console.log(msg);
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(msg);
      // The page has what it needs; stop so `npm run og` terminates.
      setTimeout(() => server.close(), 150);
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(CARD));
});

server.listen(PORT, () => {
  console.log(`og card generator on http://localhost:${PORT} — open it to write the image`);
});
