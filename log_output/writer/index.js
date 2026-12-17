const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dirPath = '/usr/src/app/files';
const filePath = path.join(dirPath, 'timestamp.txt');
const randomString = crypto.randomUUID();

if (!fs.existsSync(dirPath)) {
  fs.mkdirSync(dirPath, { recursive: true });
}

const writeTimestamp = () => {
  const line = `${new Date().toISOString()}: ${randomString}`;
  fs.writeFileSync(filePath, line);
  console.log(line);
};

writeTimestamp();
setInterval(writeTimestamp, 5000);
