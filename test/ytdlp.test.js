const { test } = require('node:test');
const assert = require('node:assert/strict');
const { argumentosBusca, faixasDoJson, eUrl } = require('../src/music/ytdlp');

test('nome vira busca e link vai direto, sempre depois de "--"', () => {
  const busca = argumentosBusca('never gonna give you up', { busca: 'scsearch', maxPlaylist: 10 });
  assert.deepEqual(busca.slice(-2), ['--', 'scsearch1:never gonna give you up']);
  assert.ok(busca.includes('10'));
  const link = argumentosBusca('https://soundcloud.com/artista/musica');
  assert.deepEqual(link.slice(-2), ['--', 'https://soundcloud.com/artista/musica']);
});

test('texto que parece opção não vira opção do yt-dlp', () => {
  const args = argumentosBusca('--exec "rm -rf /"');
  assert.equal(args.at(-2), '--');
  assert.equal(args.at(-1), 'ytsearch1:--exec "rm -rf /"');
});

test('só http e https contam como link', () => {
  assert.ok(eUrl('https://youtu.be/abc'));
  assert.ok(!eUrl('file:///etc/passwd'));
  assert.ok(!eUrl('musica qualquer'));
});

test('converte playlist e vídeo único em faixas', () => {
  const playlist = {
    _type: 'playlist',
    entries: [
      { title: 'Um', url: 'https://www.youtube.com/watch?v=1', duration: 61 },
      { title: 'Dois', id: '2', ie_key: 'Youtube', duration: null },
      { title: 'Sem link' },
    ],
  };
  const faixas = faixasDoJson(playlist, 'u1');
  assert.deepEqual(
    faixas.map((x) => [x.titulo, x.url, x.duracao]),
    [
      ['Um', 'https://www.youtube.com/watch?v=1', 61],
      ['Dois', 'https://www.youtube.com/watch?v=2', 0],
    ],
  );
  assert.equal(faixas[0].pedidoPor, 'u1');
  const unico = faixasDoJson({ title: 'Solo', webpage_url: 'https://soundcloud.com/a/b', duration: 200 }, 'u2');
  assert.equal(unico[0].url, 'https://soundcloud.com/a/b');
});
