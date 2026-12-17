const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const filePath = path.join('/usr/src/app/files', 'timestamp.txt');

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(`${content}\n`);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('Waiting for timestamp...\n');
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found\n');
  }
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
