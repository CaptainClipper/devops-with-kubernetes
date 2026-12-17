const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const dirPath = '/usr/src/app/files';
const imagePath = path.join(dirPath, 'image.jpg');
const TEN_MINUTES = 10 * 60 * 1000;

if (!fs.existsSync(dirPath)) {
  fs.mkdirSync(dirPath, { recursive: true });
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
    downloadImage('https://picsum.photos/1200');
    return;
  }
  const stats = fs.statSync(imagePath);
  const age = Date.now() - stats.mtimeMs;
  if (age > TEN_MINUTES) {
    downloadImage('https://picsum.photos/1200');
  }
};

ensureImage();

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    ensureImage();
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <html>
        <body style="font-family: sans-serif; padding: 20px;">
          <h1>The Project App</h1>
          <img src="/image.jpg" alt="Random cached image" style="max-width: 400px; display: block; margin-bottom: 16px;" />
          <form onsubmit="return false;" style="margin-bottom: 16px;">
            <input type="text" maxlength="140" placeholder="Write a todo (max 140 chars)" style="width: 260px; padding: 6px;" />
            <button type="submit" style="padding: 6px 12px;">Create TODO</button>
          </form>
          <ul>
            <li>Learn JavaScript</li>
            <li>Learn React</li>
            <li>Build a project</li>
          </ul>
          <p>DevOps with Kubernetes 2026</p>
        </body>
      </html>
    `);
  } else if (req.method === 'GET' && req.url === '/image.jpg') {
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
