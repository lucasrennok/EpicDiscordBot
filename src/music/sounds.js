// Efeitos sonoros: qualquer arquivo de áudio na pasta sounds/ vira uma opção do /sfx.
const fs = require('node:fs');
const path = require('node:path');

const EXTENSOES = new Set(['.mp3', '.ogg', '.wav', '.m4a', '.opus', '.flac', '.webm']);

function listarEfeitos(pasta) {
  let arquivos = [];
  try {
    arquivos = fs.readdirSync(pasta);
  } catch {
    return [];
  }
  return arquivos
    .filter((arquivo) => EXTENSOES.has(path.extname(arquivo).toLowerCase()))
    .map((arquivo) => ({
      nome: path.basename(arquivo, path.extname(arquivo)).toLowerCase(),
      arquivo: path.join(pasta, arquivo),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome));
}

function acharEfeito(pasta, nome) {
  const procurado = String(nome || '')
    .trim()
    .toLowerCase();
  return listarEfeitos(pasta).find((efeito) => efeito.nome === procurado) ?? null;
}

module.exports = { listarEfeitos, acharEfeito };
