const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const timestampFile = path.join('/usr/src/app/files', 'timestamp.txt');
const pongsFile = path.join('/usr/src/app/files', 'pongs.txt');

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    const timestamp = fs.existsSync(timestampFile) ? fs.readFileSync(timestampFile, 'utf8').trim() : 'Waiting for timestamp...';
    const pongs = fs.existsSync(pongsFile) ? fs.readFileSync(pongsFile, 'utf8').trim() : '0';
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`${timestamp}.\nPing / Pongs: ${pongs}\n`);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found\n');
  }
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
