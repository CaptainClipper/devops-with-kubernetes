const http = require('http');
const { Pool } = require('pg');

const PORT = process.env.PORT;
const TODOS_PATH = process.env.BACKEND_TODOS_PATH;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const initDb = async () => {
  while (true) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS todos (
          id SERIAL PRIMARY KEY,
          text VARCHAR(140) NOT NULL
        );
      `);
      console.log('Todos table ready');
      break;
    } catch (err) {
      console.log('Waiting for Postgres...', err.message);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
};

const server = http.createServer(async (req, res) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);

  if (req.method === 'GET' && req.url === TODOS_PATH) {
    const result = await pool.query('SELECT text FROM todos ORDER BY id ASC');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result.rows.map((r) => r.text)));
  } else if (req.method === 'POST' && req.url === TODOS_PATH) {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const text = (parsed.todo || '').trim();

        if (!text) {
          console.warn('REJECTED: empty todo received');
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Todo cannot be empty' }));
          return;
        }

        if (text.length > 140) {
          console.warn(`REJECTED: todo exceeds 140 characters (length=${text.length}): "${text}"`);
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Todo must be 140 characters or less' }));
          return;
        }

        await pool.query('INSERT INTO todos (text) VALUES ($1)', [text]);
        console.log(`CREATED: todo added (length=${text.length}): "${text}"`);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, todo: text }));
      } catch (e) {
        console.error('REJECTED: invalid JSON payload', e.message);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found\n');
  }
});

initDb().then(() => {
  server.listen(PORT, () => {
    console.log(`Server started in port ${PORT}`);
  });
});
