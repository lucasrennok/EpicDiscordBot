// Busca e toca áudio com o yt-dlp (precisa estar instalado; veja o README).
// Os comandos rodam sem shell e com "--" antes do texto, então nada do usuário vira opção.
const { execFile, spawn } = require('node:child_process');

class YtDlpError extends Error {}

function eUrl(texto) {
  try {
    const url = new URL(texto);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function argumentosBusca(consulta, { busca = 'ytsearch', maxPlaylist = 25 } = {}) {
  const alvo = eUrl(consulta) ? consulta : `${busca}1:${consulta}`;
  return ['--dump-single-json', '--flat-playlist', '--no-warnings', '--playlist-end', String(maxPlaylist), '--', alvo];
}

function urlDaEntrada(entrada) {
  const url = entrada.webpage_url || entrada.url;
  if (url && eUrl(url)) return url;
  if (entrada.id && /youtube/i.test(entrada.ie_key || entrada.extractor_key || '')) {
    return `https://www.youtube.com/watch?v=${entrada.id}`;
  }
  return null;
}

/** Converte o JSON do yt-dlp (vídeo único ou playlist) em faixas da fila. */
function faixasDoJson(json, pedidoPor) {
  const entradas = json?._type === 'playlist' ? (json.entries ?? []) : [json];
  return entradas
    .map((entrada) => ({
      titulo: entrada?.title || 'Sem título',
      url: entrada ? urlDaEntrada(entrada) : null,
      duracao: Number(entrada?.duration) || 0,
      miniatura: entrada?.thumbnail || entrada?.thumbnails?.at?.(-1)?.url || null,
      pedidoPor,
      tipo: 'musica',
    }))
    .filter((faixa) => faixa.url);
}

function buscarFaixas(consulta, { ytdlpPath, busca, maxPlaylist, pedidoPor }) {
  return new Promise((resolve, reject) => {
    execFile(
      ytdlpPath,
      argumentosBusca(consulta, { busca, maxPlaylist }),
      { timeout: 45000, maxBuffer: 20 * 1024 * 1024, windowsHide: true },
      (erro, saida, stderr) => {
        if (erro?.code === 'ENOENT') {
          reject(new YtDlpError('O yt-dlp não está instalado no computador do bot (veja o README).'));
          return;
        }
        if (erro) {
          const motivo = (stderr || erro.message).split('\n').find((l) => l.includes('ERROR')) || 'nada encontrado';
          reject(new YtDlpError(`Não consegui abrir isso: ${motivo.replace(/^ERROR:\s*/, '').slice(0, 180)}`));
          return;
        }
        try {
          resolve(faixasDoJson(JSON.parse(saida), pedidoPor));
        } catch {
          reject(new YtDlpError('Resposta inesperada do yt-dlp.'));
        }
      },
    );
  });
}

/** Processo do yt-dlp que escreve o áudio da faixa na saída padrão. */
function abrirAudio(url, ytdlpPath) {
  return spawn(ytdlpPath, ['-f', 'bestaudio/best', '-o', '-', '--quiet', '--no-warnings', '--no-playlist', '--', url], {
    stdio: ['ignore', 'pipe', 'ignore'],
    windowsHide: true,
  });
}

module.exports = { buscarFaixas, abrirAudio, argumentosBusca, faixasDoJson, eUrl, YtDlpError };
