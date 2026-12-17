const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const timestampFile = path.join('/usr/src/app/files', 'timestamp.txt');
const infoFile = path.join('/usr/src/app/config', 'information.txt');
const message = process.env.MESSAGE || '';

const getPongs = () => new Promise((resolve) => {
  http.get('http://ping-pong-svc:2345/pings', (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => resolve(data.trim() || '0'));
  }).on('error', (err) => {
    console.error('Error fetching pongs:', err.message);
    resolve('0');
  });
});

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    const fileContent = fs.existsSync(infoFile)
      ? fs.readFileSync(infoFile, 'utf8').trim()
      : 'no file';
    const timestamp = fs.existsSync(timestampFile)
      ? fs.readFileSync(timestampFile, 'utf8').trim()
      : 'Waiting for timestamp...';
    const pongs = await getPongs();
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(
      `file content: ${fileContent}\n` +
      `env variable: MESSAGE=${message}\n` +
      `${timestamp}.\n` +
      `Ping / Pongs: ${pongs}\n`
    );
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found\n');
  }
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
