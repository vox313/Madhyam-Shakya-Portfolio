import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { createGzip } from 'node:zlib';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml']);

export function startDistServer(distDir = resolve('dist')) {
  return new Promise((resolvePromise, reject) => {
    const server = createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);

      // Mirror vercel.json permanent redirect
      if (pathname === '/cv' || pathname === '/cv/') {
        res.writeHead(301, { Location: '/about' });
        res.end();
        return;
      }

      const safePath = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
      let filePath = join(distDir, safePath);
      let status = 200;

      if (existsSync(filePath) && statSync(filePath).isDirectory()) {
        const indexCandidate = join(filePath, 'index.html');
        if (existsSync(indexCandidate)) {
          filePath = indexCandidate;
        }
      } else if (!existsSync(filePath)) {
        const cleanCandidate = join(distDir, safePath, 'index.html');
        const htmlCandidate = `${filePath}.html`;
        if (existsSync(cleanCandidate)) {
          filePath = cleanCandidate;
        } else if (existsSync(htmlCandidate)) {
          filePath = htmlCandidate;
        } else {
          filePath = join(distDir, '404.html');
          status = 404;
        }
      }

      if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = extname(filePath).toLowerCase();
      const contentType = MIME[ext] || 'application/octet-stream';
      const acceptsGzip = /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));
      const headers = {
        'Content-Type': contentType,
        'Cache-Control': pathname.startsWith('/assets/') || pathname.startsWith('/fonts/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      };

      if (acceptsGzip && COMPRESSIBLE.has(ext)) {
        headers['Content-Encoding'] = 'gzip';
        res.writeHead(status, headers);
        createReadStream(filePath).pipe(createGzip()).pipe(res);
      } else {
        res.writeHead(status, headers);
        createReadStream(filePath).pipe(res);
      }
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolvePromise({
        server,
        port: addr.port,
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((done) => {
          server.closeAllConnections?.();
          server.close(done);
        }),
      });
    });
  });
}
