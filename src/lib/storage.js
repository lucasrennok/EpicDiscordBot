// Arquivo JSON simples para guardar dados entre reinícios (configuração dos servidores,
// jogos já avisados). A gravação é atômica: escreve num arquivo temporário e renomeia.
const fs = require('node:fs');
const path = require('node:path');

class JsonStore {
  constructor(arquivo, padrao) {
    this.arquivo = arquivo;
    this.padrao = padrao;
    this.dados = null;
  }

  ler() {
    if (this.dados) return this.dados;
    try {
      this.dados = JSON.parse(fs.readFileSync(this.arquivo, 'utf8'));
    } catch (erro) {
      if (erro.code !== 'ENOENT') {
        console.warn(`Arquivo ${path.basename(this.arquivo)} inválido, começando do zero.`);
      }
      this.dados = structuredClone(this.padrao);
    }
    return this.dados;
  }

  salvar() {
    const dados = this.ler();
    fs.mkdirSync(path.dirname(this.arquivo), { recursive: true });
    const temporario = `${this.arquivo}.tmp`;
    fs.writeFileSync(temporario, JSON.stringify(dados, null, 2));
    fs.renameSync(temporario, this.arquivo);
  }

  atualizar(alterar) {
    const resultado = alterar(this.ler());
    this.salvar();
    return resultado;
  }
}

module.exports = { JsonStore };
