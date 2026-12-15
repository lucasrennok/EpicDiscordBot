// Fila de músicas de um servidor: tocar, pular, pausar, volume, repetição e embaralhar.
// A parte do Discord (conexão de voz) fica em manager.js; aqui é só a lógica da fila,
// o que permite testar sem conectar em nada.
const { EventEmitter } = require('node:events');
const { AudioPlayerStatus } = require('@discordjs/voice');

const MODOS_REPETICAO = ['off', 'faixa', 'fila'];

class GuildPlayer extends EventEmitter {
  /**
   * @param {object} opcoes
   * @param {import('@discordjs/voice').AudioPlayer} opcoes.player
   * @param {(faixa: object, volume: number) => { resource: any, encerrar: () => void }} opcoes.criarRecurso
   */
  constructor({ player, criarRecurso, volume = 50, maxFila = 100 }) {
    super();
    this.player = player;
    this.criarRecurso = criarRecurso;
    this.volume = volume;
    this.maxFila = maxFila;
    this.fila = [];
    this.atual = null;
    this.repeticao = 'off';
    this.encerrarAtual = null;
    this.pulando = false;

    this.player.on(AudioPlayerStatus.Idle, () => this.aoTerminar());
    this.player.on('error', (erro) => {
      this.emit('erro', erro, this.atual);
    });
  }

  get tocando() {
    return this.atual !== null;
  }

  get pausado() {
    return this.player.state.status === AudioPlayerStatus.Paused;
  }

  /** Coloca faixas na fila. Com "primeiro", entram logo depois da atual. Devolve quantas entraram. */
  adicionar(faixas, { primeiro = false } = {}) {
    const espaco = Math.max(0, this.maxFila - this.fila.length);
    const aceitas = faixas.slice(0, espaco);
    if (primeiro) this.fila.unshift(...aceitas);
    else this.fila.push(...aceitas);
    if (!this.tocando) this.tocarProxima();
    return aceitas.length;
  }

  tocarProxima() {
    this.encerrarAtual?.();
    this.encerrarAtual = null;

    const anterior = this.atual?.tipo === 'efeito' ? null : this.atual; // efeitos nunca repetem
    if (anterior && !this.pulando && this.repeticao === 'faixa') {
      this.fila.unshift(anterior);
    } else if (anterior && this.repeticao === 'fila') {
      this.fila.push(anterior);
    }
    this.pulando = false;

    const proxima = this.fila.shift() ?? null;
    this.atual = proxima;
    if (!proxima) {
      this.emit('vazia');
      return null;
    }
    try {
      const { resource, encerrar } = this.criarRecurso(proxima, proxima.tipo === 'efeito' ? 100 : this.volume);
      this.recurso = resource;
      this.encerrarAtual = encerrar;
      this.player.play(resource);
      this.emit('tocando', proxima);
    } catch (erro) {
      this.emit('erro', erro, proxima);
      return this.tocarProxima();
    }
    return proxima;
  }

  aoTerminar() {
    if (this.atual) this.tocarProxima();
  }

  pular() {
    if (!this.atual) return null;
    const pulada = this.atual;
    this.pulando = true;
    this.player.stop(true); // gera o evento Idle, que chama tocarProxima
    return pulada;
  }

  parar() {
    this.fila = [];
    this.repeticao = 'off';
    this.atual = null;
    this.encerrarAtual?.();
    this.encerrarAtual = null;
    this.player.stop(true);
    this.emit('vazia');
  }

  pausar() {
    return this.player.pause();
  }

  continuar() {
    return this.player.unpause();
  }

  definirVolume(valor) {
    this.volume = Math.min(100, Math.max(0, Math.round(valor)));
    if (this.atual?.tipo !== 'efeito') this.recurso?.volume?.setVolume(this.volume / 100);
    return this.volume;
  }

  definirRepeticao(modo) {
    if (!MODOS_REPETICAO.includes(modo)) throw new Error(`Modo inválido: ${modo}`);
    this.repeticao = modo;
    return modo;
  }

  embaralhar(aleatorio = Math.random) {
    for (let i = this.fila.length - 1; i > 0; i--) {
      const j = Math.floor(aleatorio() * (i + 1));
      [this.fila[i], this.fila[j]] = [this.fila[j], this.fila[i]];
    }
    return this.fila.length;
  }

  /** Remove a faixa na posição (começando em 1) da fila. */
  remover(posicao) {
    if (posicao < 1 || posicao > this.fila.length) return null;
    return this.fila.splice(posicao - 1, 1)[0];
  }

  destruir() {
    this.removeAllListeners();
    this.parar();
    this.player.removeAllListeners();
  }
}

module.exports = { GuildPlayer, MODOS_REPETICAO };
