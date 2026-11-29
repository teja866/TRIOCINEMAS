import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, 'dist');
const BACKEND_TARGET = 'http://127.0.0.1:8000';
const PORT = 5000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  // Enable CORS headers on all requests
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 1. Proxy /api, /v3/api-docs, /swagger-ui requests to API Gateway port 8000
  if (
    req.url.startsWith('/api') ||
    req.url.startsWith('/v3/api-docs') ||
    req.url.startsWith('/swagger-ui') ||
    req.url.startsWith('/user-api-docs') ||
    req.url.startsWith('/movie-api-docs') ||
    req.url.startsWith('/theater-api-docs') ||
    req.url.startsWith('/booking-api-docs')
  ) {
    const targetUrl = new URL(req.url, BACKEND_TARGET);
    const options = {
      method: req.method,
      headers: {
        ...req.headers,
        host: '127.0.0.1:8000',
      },
    };

    const proxyReq = http.request(targetUrl, options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    });

    proxyReq.on('error', (err) => {
      console.error('Proxy Error to 8000:', err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'API Gateway on port 8000 is unavailable', details: err.message }));
    });

    req.pipe(proxyReq, { end: true });
    return;
  }

  // 2. Serve static files with SPA fallback
  let safePath = path.normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (safePath === '/') safePath = '/index.html';
  let filePath = path.join(DIST_DIR, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500);
        res.end('Server error loading asset');
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
      });
      res.end(content);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Trio Cinemas Unified Production Server running at http://0.0.0.0:${PORT}`);
  console.log(`Proxying all /api/* calls directly to API Gateway at ${BACKEND_TARGET}`);
});
