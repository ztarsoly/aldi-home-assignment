import http from 'node:http';

const PORT = process.env.PORT || 4200;
const USER = {
  email: process.env.TEST_USER_EMAIL || 'qa.engineer@example.com',
  password: process.env.TEST_USER_PASSWORD || 'ValidPass123!',
};
const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];
const tasks = new Map();
let nextId = 1;

const page = (body, script = '') =>
  `<!doctype html><html><head><meta charset="utf-8"><title>Mock App</title></head><body>${body}<script>${script}</script></body></html>`;

const loginPage = page(`
<h1>Sign in</h1>
<form id="f" novalidate>
  <label for="email">Email</label>
  <input id="email" name="email" type="email">
  <label for="password">Password</label>
  <input id="password" name="password" type="password">
  <button id="submit" type="submit" disabled>Sign in</button>
</form>
<div id="err"></div>`, `
const e = document.getElementById('email'), p = document.getElementById('password'),
  b = document.getElementById('submit'), err = document.getElementById('err');
const valid = () => /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(e.value) && p.value.length > 0;
const refresh = () => { b.disabled = !valid(); };
e.addEventListener('input', refresh); p.addEventListener('input', refresh);
document.getElementById('f').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const r = await fetch('/api/v1/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: e.value, password: p.value }) });
  if (r.ok) { location.href = '/dashboard'; return; }
  err.innerHTML = '<div role="alert">Invalid email or password</div>';
});`);

const dashboardPage = page('<h1>Welcome to the dashboard</h1>');

const tasksPage = page('<h1>Tasks</h1><div id="list"></div>', `
const list = document.getElementById('list');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
async function load() {
  const tasks = await (await fetch('/api/v1/tasks')).json();
  list.innerHTML = tasks.map((t) => '<div class="task-card" data-testid="task-card" data-task-id="' + t.id + '">' +
    '<h3>' + esc(t.title) + '</h3>' +
    '<button data-testid="delete-task-btn" data-id="' + t.id + '">Delete</button></div>').join('');
}
list.addEventListener('click', (ev) => {
  const id = ev.target.dataset && ev.target.dataset.id;
  if (!id) return;
  const ok = document.createElement('button');
  ok.dataset.testid = 'confirm-delete-btn'; ok.setAttribute('data-testid', 'confirm-delete-btn'); ok.textContent = 'Confirm';
  ok.onclick = async () => { await fetch('/api/v1/tasks/' + id, { method: 'DELETE' }); ok.remove(); load(); };
  document.body.appendChild(ok);
});
load();`);

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve(null); } });
  });
}

function validate(body, partial = false) {
  if (!body || typeof body !== 'object') return 'Invalid JSON body';
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) return 'title is required';
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) return 'invalid status';
  return null;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;

  if (req.method === 'GET' && (path === '/' || path === '/login')) return send(res, 200, loginPage, 'text/html');
  if (req.method === 'GET' && path === '/dashboard') return send(res, 200, dashboardPage, 'text/html');
  if (req.method === 'GET' && path === '/tasks') return send(res, 200, tasksPage, 'text/html');

  if (req.method === 'POST' && path === '/api/v1/login') {
    const b = await readJson(req);
    if (b && b.email === USER.email && b.password === USER.password) return send(res, 200, { token: 'mock-token' });
    return send(res, 401, { error: 'Invalid email or password' });
  }

  if (path === '/api/v1/tasks' && req.method === 'GET') return send(res, 200, [...tasks.values()]);
  if (path === '/api/v1/tasks' && req.method === 'POST') {
    const b = await readJson(req);
    const err = validate(b);
    if (err) return send(res, 400, { error: err });
    const task = { id: nextId++, title: b.title, description: b.description ?? '', status: b.status ?? 'TODO' };
    tasks.set(task.id, task);
    return send(res, 201, task);
  }

  const m = path.match(/^\/api\/v1\/tasks\/(\d+)$/);
  if (m) {
    const id = Number(m[1]);
    const task = tasks.get(id);
    if (!task) return send(res, 404, { error: 'Task not found' });
    if (req.method === 'GET') return send(res, 200, task);
    if (req.method === 'PUT') {
      const b = await readJson(req);
      const err = validate(b);
      if (err) return send(res, 400, { error: err });
      const updated = { id, title: b.title, description: b.description ?? '', status: b.status ?? task.status };
      tasks.set(id, updated);
      return send(res, 200, updated);
    }
    if (req.method === 'DELETE') { tasks.delete(id); return send(res, 204); }
  }

  send(res, 404, { error: 'Not found' });
}).listen(PORT, () => console.log('Mock app listening on http://localhost:' + PORT));
