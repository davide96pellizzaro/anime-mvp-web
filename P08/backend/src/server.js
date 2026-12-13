// P08 backend — scaffold (zero dipendenze, Node >=22)
// P08.1: solo /health. Le route API (/api/v1/*) arrivano in P08.2+ secondo P07 §5.
import http from 'node:http';
import { pathToFileURL } from 'node:url';

const VERSION = '0.1.0';

export function createServer() {
  return http.createServer((req, res) => {
    const send = (code, obj) => {
      res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(obj));
    };
    if (req.method === 'GET' && req.url === '/health') {
      send(200, { status: 'ok', service: 'anime-mvp-backend', version: VERSION });
      return;
    }
    send(404, { error: 'not_found' });
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const port = Number(process.env.PORT || 3000);
  createServer().listen(port, () => {
    console.log(`backend scaffold listening on :${port}`);
  });
}