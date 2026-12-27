// Made by Farbod Yekta.
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Engine = require('../web/engine.js');

const PORT = Number(process.env.PORT || 8787);

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (err) { reject(err); }
    });
  });
}

function send(res, status, data, contentType = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': contentType, 'Access-Control-Allow-Origin': '*' });
  res.end(typeof data === 'string' ? data : JSON.stringify(data, null, 2));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    return res.end();
  }
  try {
    if (req.method === 'GET' && req.url === '/api/health') {
      return send(res, 200, { ok: true, service: 'emergency-readiness-planner', version: '1.0.0' });
    }
    if (req.method === 'GET' && req.url === '/api/hazards') {
      return send(res, 200, { hazards: Engine.HAZARDS });
    }
    if (req.method === 'POST' && req.url === '/api/calculate/supplies') {
      const payload = await readJson(req);
      return send(res, 200, Engine.calculateSupplies(payload));
    }
    if (req.method === 'POST' && req.url === '/api/audit/expiration') {
      const payload = await readJson(req);
      return send(res, 200, Engine.analyzeExpiration(payload.items || [], payload.todayIso));
    }
    if (req.method === 'POST' && req.url === '/api/gobag/evaluate') {
      const payload = await readJson(req);
      return send(res, 200, Engine.evaluateGoBag(payload));
    }
    if (req.method === 'POST' && req.url === '/api/export/ical') {
      const payload = await readJson(req);
      return send(res, 200, Engine.inventoryToIcal(payload.items || []), 'text/calendar; charset=utf-8');
    }
    send(res, 404, { error: 'Not found' });
  } catch (err) {
    send(res, 400, { error: String(err.message || err) });
  }
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, () => console.log(`Emergency Readiness API listening on http://localhost:${PORT}`));
}

export default server;
