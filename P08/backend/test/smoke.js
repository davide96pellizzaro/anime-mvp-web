// P08 smoke test scaffold — verifica /health su porta effimera (offline, zero-dep).
import { createServer } from '../src/server.js';

const server = createServer();
await new Promise((resolve) => server.listen(0, resolve));
const port = server.address().port;

const res = await fetch(`http://127.0.0.1:${port}/health`);
const body = await res.json();
console.log(`smoke GET /health -> ${res.status} ${JSON.stringify(body)}`);

if (res.status !== 200 || body.status !== 'ok') {
  console.error('SMOKE FAIL');
  process.exit(1);
}
server.close();
console.log('SMOKE OK');