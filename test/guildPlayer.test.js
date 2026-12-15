const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { AudioPlayerStatus } = require('@discordjs/voice');
const { GuildPlayer } = require('../src/music/GuildPlayer');

// Player falso: guarda o que tocou e dispara Idle quando paramos.
class PlayerFalso extends EventEmitter {
  constructor() {
    super();
    this.tocados = [];
    this.state = { status: AudioPlayerStatus.Idle };
  }
  play(recurso) {
    this.tocados.push(recurso.faixa.titulo);
    this.state = { status: AudioPlayerStatus.Playing };
  }
  stop() {
    this.state = { status: AudioPlayerStatus.Idle };
    this.emit(AudioPlayerStatus.Idle);
    return true;
  }
  pause() {
    if (this.state.status !== AudioPlayerStatus.Playing) return false;
    this.state = { status: AudioPlayerStatus.Paused };
    return true;
  }
  unpause() {
    if (this.state.status !== AudioPlayerStatus.Paused) return false;
    this.state = { status: AudioPlayerStatus.Playing };
    return true;
  }
  terminar() {
    this.stop();
  }
}

function criar(opcoes = {}) {
  const player = new PlayerFalso();
  const encerrados = [];
  const volumes = [];
  const fila = new GuildPlayer({
    player,
    criarRecurso: (faixa, volume) => {
      volumes.push(volume);
      return {
        resource: { faixa, volume: { setVolume: (v) => volumes.push(v * 100) } },
        encerrar: () => encerrados.push(faixa.titulo),
      };
    },
    ...opcoes,
  });
  return { fila, player, encerrados, volumes };
}

const f = (titulo, tipo = 'musica') => ({ titulo, tipo });

test('toca na ordem e esvazia no fim', () => {
  const { fila, player, encerrados } = criar();
  let vazia = false;
  fila.on('vazia', () => (vazia = true));
  fila.adicionar([f('A'), f('B')]);
  assert.equal(fila.atual.titulo, 'A');
  player.terminar();
  player.terminar();
  assert.deepEqual(player.tocados, ['A', 'B']);
  assert.equal(fila.atual, null);
  assert.ok(vazia);
  assert.deepEqual(encerrados, ['A', 'B']); // processos de cada faixa encerrados
});

test('pular vai para a próxima, mesmo repetindo a música atual', () => {
  const { fila, player } = criar();
  fila.adicionar([f('A'), f('B')]);
  fila.definirRepeticao('faixa');
  player.terminar(); // terminou sozinha: repete
  assert.deepEqual(player.tocados, ['A', 'A']);
  assert.equal(fila.pular().titulo, 'A'); // pulou: não repete
  assert.equal(fila.atual.titulo, 'B');
});

test('repetir a fila coloca a música no fim', () => {
  const { fila, player } = criar();
  fila.adicionar([f('A'), f('B')]);
  fila.definirRepeticao('fila');
  player.terminar();
  player.terminar();
  player.terminar();
  assert.deepEqual(player.tocados, ['A', 'B', 'A', 'B']);
});

test('parar limpa a fila e desliga a repetição', () => {
  const { fila, player } = criar();
  fila.adicionar([f('A'), f('B'), f('C')]);
  fila.definirRepeticao('fila');
  fila.parar();
  assert.equal(fila.atual, null);
  assert.equal(fila.fila.length, 0);
  assert.equal(fila.repeticao, 'off');
  assert.deepEqual(player.tocados, ['A']);
});

test('efeito sonoro entra antes da próxima música, com volume cheio, e nunca repete', () => {
  const { fila, player, volumes } = criar({ volume: 40 });
  fila.adicionar([f('A'), f('B')]);
  fila.definirRepeticao('faixa');
  fila.adicionar([f('efeito', 'efeito')], { primeiro: true });
  fila.pular();
  assert.equal(fila.atual.titulo, 'efeito');
  player.terminar();
  assert.deepEqual(player.tocados, ['A', 'efeito', 'B']);
  assert.deepEqual(volumes, [40, 100, 40]);
});

test('volume fica entre 0 e 100 e vale para a música atual', () => {
  const { fila, volumes } = criar();
  fila.adicionar([f('A')]);
  assert.equal(fila.definirVolume(150), 100);
  assert.equal(fila.definirVolume(-5), 0);
  assert.equal(volumes.at(-1), 0);
});

test('fila respeita o limite', () => {
  const { fila } = criar({ maxFila: 2 });
  assert.equal(fila.adicionar([f('A'), f('B'), f('C'), f('D')]), 2); // A toca, B e C... só 2 cabem
  assert.equal(fila.fila.length, 1);
});

test('pausar, continuar, remover e embaralhar', () => {
  const { fila } = criar();
  fila.adicionar([f('A'), f('B'), f('C'), f('D')]);
  assert.ok(fila.pausar());
  assert.ok(fila.pausado);
  assert.ok(!fila.pausar());
  assert.ok(fila.continuar());
  assert.equal(fila.remover(2).titulo, 'C');
  assert.equal(fila.remover(10), null);
  fila.embaralhar(() => 0);
  assert.deepEqual(
    fila.fila.map((x) => x.titulo),
    ['D', 'B'],
  );
  assert.throws(() => fila.definirRepeticao('sempre'));
});

test('se uma faixa não abre, pula para a próxima e avisa', () => {
  const player = new PlayerFalso();
  const erros = [];
  const fila = new GuildPlayer({
    player,
    criarRecurso: (faixa) => {
      if (faixa.titulo === 'quebrada') throw new Error('falhou');
      return { resource: { faixa }, encerrar: () => {} };
    },
  });
  fila.on('erro', (erro, faixa) => erros.push(faixa.titulo));
  fila.adicionar([f('quebrada'), f('B')]);
  assert.deepEqual(player.tocados, ['B']);
  assert.deepEqual(erros, ['quebrada']);
});
