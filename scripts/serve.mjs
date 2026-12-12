// Local-only static export preview. No application API or server-side product logic.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root = resolve('out');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain' };
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const body = await readFile(file);
    const type = types[extname(file)] || 'application/octet-stream';
    // Reuse preloaded images within the page, revalidate on the next visit.
    const cache = type.startsWith('image/') ? 'private, no-cache' : 'no-store';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache }).end(body);
  } catch (error) {
    // Browsers probe for this optional icon even when the page declares none.
    if (error.code === 'ENOENT' && error.path === resolve(root, 'favicon.ico')) {
      res.writeHead(204, { 'Cache-Control': 'no-store' }).end();
      return;
    }
    res.writeHead(404).end('Not found');
  }
}).listen(3000, '127.0.0.1', () => console.log('Pythia’s Veil: http://127.0.0.1:3000'));
