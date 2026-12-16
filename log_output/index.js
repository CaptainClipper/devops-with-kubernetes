const crypto = require('crypto');

const randomString = crypto.randomUUID();

const logStatus = () => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp}: ${randomString}`);
};

logStatus();
setInterval(logStatus, 5000);
