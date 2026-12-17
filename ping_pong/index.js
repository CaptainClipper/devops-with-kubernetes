const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const dirPath = '/usr/src/app/files';
const pongsFile = path.join(dirPath, 'pongs.txt');

if (!fs.existsSync(dirPath)) {
  fs.mkdirSync(dirPath, { recursive: true });
}

let counter = 0;
if (fs.existsSync(pongsFile)) {
  const saved = parseInt(fs.readFileSync(pongsFile, 'utf8'), 10);
  if (!Number.isNaN(saved)) counter = saved;
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/pingpong') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`pong ${counter}\n`);
    counter += 1;
    fs.writeFileSync(pongsFile, `${counter}`);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found\n');
  }
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
