// Server statis kecil untuk mencoba di komputer: node sirah-anak/serve.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const akar = fileURLToPath(new URL('.', import.meta.url));
const jenis = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
export const server = createServer(async (q, s) => {
  try {
    const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), f = join(akar, p.endsWith(sep) ? p + 'index.html' : p);
    if (!f.startsWith(akar)) throw 0;
    const isi = await readFile(f); s.writeHead(200, { 'Content-Type': jenis[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); s.end(isi);
  } catch { s.writeHead(404); s.end('Tidak ditemukan'); }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(process.env.PORT || 4173, '127.0.0.1', () => console.log('http://localhost:' + (process.env.PORT || 4173)));
