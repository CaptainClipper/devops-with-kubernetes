const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');

const PORT = process.env.PORT;
const IMAGE_URL = process.env.IMAGE_URL;
const IMAGE_DIR = process.env.IMAGE_DIR;
const IMAGE_FILENAME = process.env.IMAGE_FILENAME;
const IMAGE_CACHE_MS = parseInt(process.env.IMAGE_CACHE_MS, 10);
const BACKEND_HOST = process.env.BACKEND_HOST;
const BACKEND_PORT = parseInt(process.env.BACKEND_PORT, 10);
const BACKEND_TODOS_PATH = process.env.BACKEND_TODOS_PATH;

const imagePath = path.join(IMAGE_DIR, IMAGE_FILENAME);

if (!fs.existsSync(IMAGE_DIR)) {
  fs.mkdirSync(IMAGE_DIR, { recursive: true });
}

const downloadImage = (url) => {
  https.get(url, (res) => {
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      downloadImage(res.headers.location);
      return;
    }
    const file = fs.createWriteStream(imagePath);
    res.pipe(file);
    file.on('finish', () => file.close());
  }).on('error', (err) => {
    console.error('Error downloading image:', err.message);
  });
};

const ensureImage = () => {
  if (!fs.existsSync(imagePath)) {
    downloadImage(IMAGE_URL);
    return;
  }
  const stats = fs.statSync(imagePath);
  if (Date.now() - stats.mtimeMs > IMAGE_CACHE_MS) {
    downloadImage(IMAGE_URL);
  }
};

const fetchTodos = () => new Promise((resolve) => {
  http.get(`http://${BACKEND_HOST}:${BACKEND_PORT}${BACKEND_TODOS_PATH}`, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      try {
        resolve(JSON.parse(data));
      } catch (e) {
        resolve([]);
      }
    });
  }).on('error', (err) => {
    console.error('Error fetching todos:', err.message);
    resolve([]);
  });
});

const createTodo = (todoText) => new Promise((resolve) => {
  const payload = JSON.stringify({ todo: todoText });
  const req = http.request({
    hostname: BACKEND_HOST,
    port: BACKEND_PORT,
    path: BACKEND_TODOS_PATH,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload),
    },
  }, (res) => {
    res.resume();
    res.on('end', () => resolve());
  });
  req.on('error', (err) => {
    console.error('Error creating todo:', err.message);
    resolve();
  });
  req.write(payload);
  req.end();
});

ensureImage();

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    ensureImage();
    const todos = await fetchTodos();
    const listItems = todos.map((t) => `<li>${t.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</li>`).join('');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <html>
        <body style="font-family: sans-serif; padding: 20px;">
          <h1>The Project App</h1>
          <img src="/${IMAGE_FILENAME}" alt="Random cached image" style="max-width: 400px; display: block; margin-bottom: 16px;" />
          <form action="${BACKEND_TODOS_PATH}" method="POST" style="margin-bottom: 16px;">
            <input type="text" name="content" maxlength="140" required placeholder="Write a todo (max 140 chars)" style="width: 260px; padding: 6px;" />
            <button type="submit" style="padding: 6px 12px;">Create TODO</button>
          </form>
          <ul>${listItems}</ul>
          <p>DevOps with Kubernetes 2026</p>
        </body>
      </html>
    `);
  } else if (req.method === 'POST' && req.url === BACKEND_TODOS_PATH) {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      const parsed = querystring.parse(body);
      if (parsed.content) {
        await createTodo(parsed.content);
      }
      res.writeHead(302, { Location: '/' });
      res.end();
    });
  } else if (req.method === 'GET' && req.url === `/${IMAGE_FILENAME}`) {
    if (fs.existsSync(imagePath)) {
      res.writeHead(200, { 'Content-Type': 'image/jpeg' });
      fs.createReadStream(imagePath).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Image not ready yet\n');
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found\n');
  }
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
