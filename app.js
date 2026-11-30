'use strict';

const http = require('node:http');

// 0.0.0.0 est indispensable dans un conteneur : 127.0.0.1 ne serait
// pas accessible depuis l'hôte ni depuis le Service Kubernetes.
const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT) || 3000;

function handleRequest(req, res) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Hello World\n');
}

const server = http.createServer(handleRequest);

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}/`);
  });
}

module.exports = { server, handleRequest, HOST, PORT };
