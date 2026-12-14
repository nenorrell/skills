// Private helper for a trusted local launcher. Copy beside lab-server.mjs and
// index.html. Consume stdout as JSON. Never stream startup logs to the learner.
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';

const dir = fileURLToPath(new URL('.', import.meta.url));
const [language, portText, ...flags] = process.argv.slice(2);
const image = new Map([['javascript', 'node:22-bookworm'], ['python', 'python:3.13-slim-bookworm']]).get(language);
const port = Number(portText);
const url = 'http://127.0.0.1:' + port + '/';
const fail = error => ({ ok: false, error });
const options = { cwd: dir, encoding: 'utf8', timeout: 3000, killSignal: 'SIGKILL' };

// Refuse redirects, foreign pages and a plain static copy with no lab runner.
async function probe(html) {
  try {
    const request = path => fetch(url + path, { redirect: 'error', signal: AbortSignal.timeout(1000) });
    const page = await request('');
    if (!page.ok || page.headers.get('cache-control') !== 'no-store') return 'busy';
    let offset = 0;
    for await (const chunk of page.body) {
      if (!html.subarray(offset, offset + chunk.length).equals(chunk)) return 'busy';
      offset += chunk.length;
    }
    if (offset !== html.length) return 'busy';
    const route = await request('run');
    return route.status === 404 && (await route.json()).error === 'No such route.' ? 'ready' : 'busy';
  } catch (error) {
    return error.cause?.code === 'ECONNREFUSED' ? 'free' : 'busy';
  }
}

async function start() {
  if (+process.versions.node.split('.')[0] < 20) return fail('node_version');
  if (!image || !Number.isInteger(port) || port < 1024 || port > 65535 ||
      flags.some(flag => flag !== '--start-docker')) return fail('invalid_config');
  let html;
  try { html = readFileSync(new URL('index.html', import.meta.url)); }
  catch { return fail('missing_lesson'); }
  const existing = await probe(html);
  if (existing === 'busy') return fail('port_busy');

  process.env.PATH += ':/opt/homebrew/bin:/usr/local/bin:/Applications/Docker.app/Contents/Resources/bin';
  const context = spawnSync('docker', ['context', 'inspect', '--format', '{{.Endpoints.docker.Host}}'], options);
  if (context.error?.code === 'ENOENT') return fail('docker_missing');
  const socket = process.env.DOCKER_HOST || context.stdout?.trim();
  if (!socket?.startsWith('unix:///')) return fail('local_docker_required');
  const docker = (...args) => spawnSync('docker', ['--host', socket, ...args], options).status === 0;
  if (!docker('info')) {
    if (!flags.includes('--start-docker') || process.platform !== 'darwin' ||
        spawnSync('open', ['-g', '-j', '-a', 'Docker'], options).status !== 0) return fail('docker_offline');
    const deadline = Date.now() + 90000;
    do {
      if (Date.now() >= deadline) return fail('docker_timeout');
      await pause(1000);
    } while (!docker('info'));
  }
  if (!docker('image', 'inspect', image)) return fail('image_missing');
  if (existing === 'ready') return { ok: true, url, reused: true };

  const child = spawn(process.execPath, ['lab-server.mjs', language, 'index.html', String(port)],
    { cwd: dir, detached: true, stdio: 'ignore', env: { ...process.env, DOCKER_HOST: socket } });
  let stopped = false;
  child.once('error', () => { stopped = true; });
  child.once('exit', () => { stopped = true; });
  const deadline = Date.now() + 12000;
  while (!stopped && Date.now() < deadline) {
    await pause(150);
    if (await probe(html) === 'ready' && !stopped) {
      child.unref();
      return { ok: true, url, reused: false, pid: child.pid };
    }
  }
  if (!stopped) child.kill();
  return fail('start_failed');
}

const result = await start().catch(() => fail('start_failed'));
console.log(JSON.stringify(result));
if (!result.ok) process.exitCode = 1;
