// Teste de integração: abre um efeito sonoro de verdade com o ffmpeg e confere que sai áudio.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { criarRecurso } = require('../src/music/audio');

test('ffmpeg converte o efeito em áudio que o Discord toca', async () => {
  const arquivo = path.join(__dirname, '..', 'sounds', 'beep.ogg');
  const { resource, encerrar } = criarRecurso({ titulo: 'beep', arquivo, tipo: 'efeito' }, 100, {
    ytdlpPath: 'yt-dlp',
    ffmpegPath: '',
  });
  let pacotes = 0;
  await new Promise((resolve, reject) => {
    resource.playStream.on('data', () => (pacotes += 1));
    resource.playStream.on('end', resolve);
    resource.playStream.on('error', reject);
  });
  encerrar();
  // 0,4 s de áudio em pacotes Opus de 20 ms ≈ 20 pacotes
  assert.ok(pacotes >= 15 && pacotes <= 25, `${pacotes} pacotes`);
  assert.equal(resource.volume.volume, 1);
});
