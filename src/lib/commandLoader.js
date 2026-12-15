// Carrega os comandos de src/commands/<categoria>/<comando>.js.
const fs = require('node:fs');
const path = require('node:path');

const PASTA = path.join(__dirname, '..', 'commands');

function carregarComandos(pasta = PASTA) {
  const comandos = new Map();
  for (const categoria of fs.readdirSync(pasta, { withFileTypes: true })) {
    if (!categoria.isDirectory()) continue;
    const pastaCategoria = path.join(pasta, categoria.name);
    for (const arquivo of fs.readdirSync(pastaCategoria).filter((f) => f.endsWith('.js'))) {
      const comando = require(path.join(pastaCategoria, arquivo));
      if (!comando.data || typeof comando.execute !== 'function') {
        throw new Error(`Comando inválido: ${categoria.name}/${arquivo}`);
      }
      if (comandos.has(comando.data.name)) {
        throw new Error(`Comando repetido: ${comando.data.name}`);
      }
      comando.categoria = categoria.name;
      comandos.set(comando.data.name, comando);
    }
  }
  return comandos;
}

module.exports = { carregarComandos };
