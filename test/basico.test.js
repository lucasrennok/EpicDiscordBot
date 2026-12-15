const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { carregarComandos } = require('../src/lib/commandLoader');
const { JsonStore } = require('../src/lib/storage');
const { GuildSettings } = require('../src/lib/guildSettings');
const { listarEfeitos, acharEfeito } = require('../src/music/sounds');
const { duracao, cortar, tempoLigado } = require('../src/lib/format');

test('todos os comandos carregam, são válidos e têm nomes únicos', () => {
  const comandos = carregarComandos();
  assert.ok(comandos.size >= 20 && comandos.size <= 100);
  for (const [nome, comando] of comandos) {
    const json = comando.data.toJSON();
    assert.equal(json.name, nome);
    assert.match(nome, /^[a-z0-9_-]{1,32}$/);
    assert.ok(json.description.length >= 1 && json.description.length <= 100, `descrição de /${nome}`);
  }
  for (const essencial of ['ping', 'help', 'free', 'play', 'skip', 'volume', 'sfx', 'join', 'leave']) {
    assert.ok(comandos.has(essencial), `/${essencial} existe`);
  }
});

test('armazenamento JSON grava e lê de volta, e sobrevive a arquivo corrompido', () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-'));
  const arquivo = path.join(pasta, 'sub', 'dados.json');
  new JsonStore(arquivo, { n: 0 }).atualizar((d) => (d.n = 5));
  assert.equal(new JsonStore(arquivo, { n: 0 }).ler().n, 5);
  fs.writeFileSync(arquivo, '{quebrado');
  assert.equal(new JsonStore(arquivo, { n: 0 }).ler().n, 0);
});

test('configuração por servidor tem padrões e pode ser removida', () => {
  const settings = new GuildSettings(fs.mkdtempSync(path.join(os.tmpdir(), 'bot-')));
  assert.deepEqual(settings.get('1'), { channelId: null, notifications: true, welcome: true });
  settings.set('1', { channelId: '99', welcome: false });
  assert.deepEqual(settings.get('1'), { channelId: '99', notifications: true, welcome: false });
  settings.remove('1');
  assert.equal(settings.get('1').channelId, null);
});

test('efeitos sonoros vêm da pasta sounds/', () => {
  const efeitos = listarEfeitos(path.join(__dirname, '..', 'sounds'));
  assert.deepEqual(
    efeitos.map((e) => e.nome),
    ['beep', 'fracasso', 'sirene', 'tada'],
  );
  assert.ok(acharEfeito(path.join(__dirname, '..', 'sounds'), ' TADA '));
  assert.equal(acharEfeito(path.join(__dirname, '..', 'sounds'), '../.env'), null);
  assert.deepEqual(listarEfeitos('/pasta/que/nao/existe'), []);
});

test('formatação de duração e textos', () => {
  assert.equal(duracao(65), '1:05');
  assert.equal(duracao(3725), '1:02:05');
  assert.equal(duracao(0), 'ao vivo');
  assert.equal(cortar('abcdef', 4), 'abc…');
  assert.equal(tempoLigado(90061000), '1d 1h 1min');
});
