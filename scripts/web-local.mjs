// 로컬에서 웹 버전 띄우기: npm run web  →  http://localhost:19100  (어드민 미리보기 모드는 ?preview=1)
// 포트가 쓰이고 있으면 다음 빈 포트를 쓴다. 정해서 쓰려면 WEB_PORT=19200 npm run web
// 브라우저는 다른 주소의 API 를 막으므로(CORS) 운영 API 를 이 프록시(웹 포트 + 1 부근)로 받아 같은 데이터로 본다(읽기 GET 만).
// 다른 API 서버를 보려면 API_TARGET=http://127.0.0.1:4110 npm run web
// 카카오 지도는 카카오 디벨로퍼스 [플랫폼 > Web] 에 http://localhost:19100 이 등록돼 있어야 뜬다.
import http from 'node:http';
import net from 'node:net';
import https from 'node:https';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TARGET = new URL(process.env.API_TARGET ?? 'https://matcast.api.adpilot.co.kr');
/** port 부터 비어 있는 첫 포트(except 는 건너뜀) */
async function freePort(port, except = -1) {
  for (let p = port; p < port + 50; p += 1) {
    if (p === except) continue;
    const ok = await new Promise((resolve) => {
      const srv = net.createServer().once('error', () => resolve(false)).once('listening', () => srv.close(() => resolve(true)));
      srv.listen(p);
    });
    if (ok) return p;
  }
  throw new Error(`${port}~${port + 49} 포트가 모두 쓰이고 있어요`);
}

const WANT_WEB = Number(process.env.WEB_PORT ?? 19100);
const WEB_PORT = await freePort(WANT_WEB);
const PROXY_PORT = await freePort(Number(process.env.PROXY_PORT ?? WEB_PORT + 1), WEB_PORT);
if (WEB_PORT !== WANT_WEB) console.log(`${WANT_WEB} 포트가 쓰이고 있어 ${WEB_PORT} 를 써요(카카오 지도는 이 주소도 등록해야 떠요)`);
console.log(`웹 http://localhost:${WEB_PORT}  (미리보기 모드 http://localhost:${WEB_PORT}/?preview=1)`);
const client = TARGET.protocol === 'https:' ? https : http;

http.createServer((req, res) => {
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (req.method !== 'GET') { res.writeHead(405, cors); return res.end(); }
  const up = client.request(new URL(req.url, TARGET), { method: 'GET', headers: { accept: req.headers.accept ?? '*/*' } }, (r) => {
    const headers = { ...r.headers, ...cors };
    delete headers['content-security-policy'];
    res.writeHead(r.statusCode ?? 502, headers);
    r.pipe(res);
  });
  up.on('error', (e) => { res.writeHead(502, cors); res.end(String(e.message)); });
  up.end();
}).listen(PROXY_PORT, '127.0.0.1', () => console.log(`API 프록시 http://localhost:${PROXY_PORT} → ${TARGET.origin}`));

// API 주소는 EXPO_PUBLIC_WEB_API_URL 로 준다(src/api/client.ts — .env 의 EXPO_PUBLIC_API_URL 은 셸 값보다 우선해서 못 바꾼다).
// 앱 개발 서버(8081)와 Metro 캐시가 섞이지 않게 웹은 따로 둔 임시 폴더(TMPDIR)의 캐시를 쓴다.
const cacheDir = fileURLToPath(new URL('../node_modules/.cache/metro-web/', import.meta.url));
mkdirSync(cacheDir, { recursive: true });
const expo = spawn('npx', ['expo', 'start', '--web', '--port', String(WEB_PORT)], {
  stdio: 'inherit',
  env: { ...process.env, TMPDIR: cacheDir, EXPO_PUBLIC_WEB_API_URL: `http://localhost:${PROXY_PORT}` },
});
const stop = () => { expo.kill('SIGINT'); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
expo.on('exit', (code) => process.exit(code ?? 0));
