// Servidor HTTP opcional, só para hospedagens que exigem uma porta aberta e checagem de saúde.
const http = require('node:http');

function iniciarHealthServer(porta, client) {
  const servidor = http.createServer((req, res) => {
    if (req.method === 'GET' && (req.url === '/' || req.url === '/health')) {
      const pronto = client.isReady();
      res.writeHead(pronto ? 200 : 503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: pronto ? 'ok' : 'starting', uptime: Math.round(process.uptime()) }));
      return;
    }
    res.writeHead(404).end();
  });
  servidor.listen(porta, () => console.log(`Health check em http://localhost:${porta}/health`));
  return servidor;
}

module.exports = { iniciarHealthServer };
