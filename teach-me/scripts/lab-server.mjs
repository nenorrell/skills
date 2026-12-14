// Serve one trusted, self-contained lesson. Run each learner submission in a fresh
// local container. Intended for a single learner on their own computer.
import { execFile, execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const runtimes = new Map([
  ['javascript', ['node:22-bookworm', 'node', '-']],
  ['python', ['python:3.13-slim-bookworm', 'python3', '-I', '-B', '-']],
]);
const [language, file, portText = '8150'] = process.argv.slice(2);
const port = Number(portText);
if (!runtimes.has(language) || !file || !Number.isInteger(port) || port < 1024 || port > 65535) {
  console.error('Usage: node lab-server.mjs javascript|python index.html [port]');
  process.exit(2);
}
const [image, ...command] = runtimes.get(language);
const html = readFileSync(file);
const host = '127.0.0.1:' + port;
const origin = 'http://' + host;
const endpoint = process.env.DOCKER_HOST || execFileSync('docker',
  ['context', 'inspect', '--format', '{{.Endpoints.docker.Host}}'],
  { encoding: 'utf8', timeout: 5000 }).trim();
if (!endpoint.startsWith('unix:///')) throw Error('Select a local Docker socket.');
const docker = ['--host', endpoint];
try {
  execFileSync('docker', [...docker, 'image', 'inspect', image], { stdio: 'ignore', timeout: 5000 });
} catch {
  console.error('Check local Docker and the required image ' + image + '. No image was pulled.');
  process.exit(1);
}

let busy = false;
function execute(code, respond) {
  busy = true;
  const name = 'lesson-' + randomUUID();
  const args = [...docker, 'run', '-i', '--rm', '--pull=never', '--name', name,
    '--network=none', '--read-only', '--user=65534:65534', '--cap-drop=ALL',
    '--security-opt=no-new-privileges', '--pids-limit=48', '--memory=192m',
    '--memory-swap=192m', '--cpus=1', '--log-driver=none',
    '--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=16m,mode=1777', '--workdir=/tmp',
    '--entrypoint=/usr/bin/timeout', image, '-s', 'KILL', '5', ...command];
  const child = execFile('docker', args,
    { timeout: 12000, killSignal: 'SIGKILL', maxBuffer: 32768 },
    (err, stdout, stderr) => {
      const exitCode = err?.code ?? 0;
      if (err?.killed || typeof exitCode !== 'number') {
        // The CLI may have exited before the container. Its own deadline also
        // applies if the local server is stopped while an exercise is running.
        execFile('docker', [...docker, 'kill', name], { timeout: 3000 }, () => { busy = false; });
        const error = exitCode === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'
          ? 'Output too long. Print fewer values.' : 'Run interrupted. Check Docker and retry.';
        return respond(422, { error });
      }
      busy = false;
      if (exitCode === 125 || exitCode === 126 || exitCode === 127) {
        console.error('Runtime error:', stderr);
        return respond(503, { error: 'Could not run the lesson. Check the runtime and server log.' });
      }
      if (exitCode === 137 || exitCode === 124) {
        return respond(422, { error: 'Run stopped. Check for a loop or excess memory use.' });
      }
      respond(200, { stdout, stderr, exitCode });
    });
  child.stdin.on('error', () => {}); // Early exits are handled by the completion callback.
  child.stdin.end(code);
}

const server = createServer({ requestTimeout: 10000 }, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'");
  function respond(status, value) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(value));
  }
  if (req.headers.host !== host) return respond(403, { error: 'Invalid host.' });
  if (req.method === 'GET' && ['/', '/index.html'].includes(req.url)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }
  if (req.method !== 'POST' || req.url !== '/run') return respond(404, { error: 'No such route.' });
  if (req.headers.origin !== origin || req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return respond(403, { error: 'Run from the local lesson page.' });
  }
  const size = Number(req.headers['content-length']);
  if (!Number.isInteger(size) || size < 1 || size > 32768) {
    return respond(413, { error: 'Send a JSON body of at most 32 KiB.' });
  }
  let body = '';
  req.setEncoding('utf8');
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    let code;
    try { code = JSON.parse(body)?.code; } catch { /* handled below */ }
    if (typeof code !== 'string' || !code.trim()) return respond(400, { error: 'Enter some code.' });
    if (busy) return respond(429, { error: 'Wait for the current run to finish.' });
    execute(code, respond);
  });
});
server.listen(port, '127.0.0.1', () => console.log('Open ' + origin + '/  (Ctrl+C to stop)'));
