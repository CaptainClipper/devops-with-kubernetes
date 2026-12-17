const http = require('http');

const PORT = process.env.PORT;
const TODOS_PATH = process.env.BACKEND_TODOS_PATH;
const todos = [
  'Learn JavaScript',
  'Learn React',
  'Build a project',
];

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === TODOS_PATH) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(todos));
  } else if (req.method === 'POST' && req.url === TODOS_PATH) {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const text = (parsed.todo || '').trim();
        if (text && text.length <= 140) {
          todos.push(text);
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, todo: text }));
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Todo must be 1-140 characters' }));
        }
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found\n');
  }
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
