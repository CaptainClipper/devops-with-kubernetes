const http = require('http');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const initDb = async () => {
  while (true) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS pings (
          id INT PRIMARY KEY,
          count INT NOT NULL
        );
      `);
      await pool.query(`
        INSERT INTO pings (id, count) VALUES (1, 0)
        ON CONFLICT (id) DO NOTHING;
      `);
      console.log('Database initialized');
      break;
    } catch (err) {
      console.log('Waiting for Postgres...', err.message);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/pingpong') {
    const result = await pool.query('UPDATE pings SET count = count + 1 WHERE id = 1 RETURNING count');
    const count = result.rows[0].count;
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`pong ${count - 1}\n`);
  } else if (req.method === 'GET' && req.url === '/pings') {
    const result = await pool.query('SELECT count FROM pings WHERE id = 1');
    const count = result.rows[0]?.count ?? 0;
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`${count}`);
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
