// Converte qualquer áudio (arquivo local ou saída do yt-dlp) em PCM com o ffmpeg,
// no formato que o Discord espera, com controle de volume.
const { spawn } = require('node:child_process');
const { createAudioResource, StreamType } = require('@discordjs/voice');
const { abrirAudio } = require('./ytdlp');

function caminhoFfmpeg(configurado) {
  if (configurado) return configurado;
  try {
    return require('ffmpeg-static') || 'ffmpeg';
  } catch {
    return 'ffmpeg';
  }
}

function argumentosFfmpeg(entrada) {
  return [
    '-hide_banner',
    '-loglevel',
    'error',
    '-i',
    entrada,
    '-vn',
    '-f',
    's16le',
    '-ar',
    '48000',
    '-ac',
    '2',
    'pipe:1',
  ];
}

/**
 * Abre a faixa e devolve { resource, encerrar }. "encerrar" mata os processos
 * (yt-dlp e ffmpeg) quando a faixa termina ou é pulada.
 */
function criarRecurso(faixa, volume, { ytdlpPath, ffmpegPath }) {
  const processos = [];
  let ffmpeg;
  if (faixa.arquivo) {
    ffmpeg = spawn(caminhoFfmpeg(ffmpegPath), argumentosFfmpeg(faixa.arquivo), {
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    });
  } else {
    const ytdlp = abrirAudio(faixa.url, ytdlpPath);
    processos.push(ytdlp);
    ffmpeg = spawn(caminhoFfmpeg(ffmpegPath), argumentosFfmpeg('pipe:0'), {
      stdio: ['pipe', 'pipe', 'ignore'],
      windowsHide: true,
    });
    ytdlp.stdout.pipe(ffmpeg.stdin);
    // Ao pular, o ffmpeg ou o yt-dlp fecham antes do outro: esses erros de cano fechado são esperados.
    ffmpeg.stdin.on('error', () => {});
    ytdlp.stdout.on('error', () => {});
    ytdlp.on('error', () => ffmpeg.kill());
  }
  processos.push(ffmpeg);
  ffmpeg.on('error', (erro) => ffmpeg.stdout.destroy(erro));

  const resource = createAudioResource(ffmpeg.stdout, {
    inputType: StreamType.Raw,
    inlineVolume: true,
    metadata: faixa,
  });
  resource.volume.setVolume(volume / 100);

  const encerrar = () => {
    for (const processo of processos) {
      if (processo.exitCode === null && !processo.killed) processo.kill();
    }
  };
  return { resource, encerrar };
}

module.exports = { criarRecurso, argumentosFfmpeg, caminhoFfmpeg };
