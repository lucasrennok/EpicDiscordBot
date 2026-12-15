// Liga a fila (GuildPlayer) à conexão de voz de cada servidor e cuida de sair do canal
// quando a fila acaba ou quando o bot fica sozinho.
const {
  createAudioPlayer,
  entersState,
  getVoiceConnection,
  joinVoiceChannel,
  NoSubscriberBehavior,
  VoiceConnectionStatus,
} = require('@discordjs/voice');
const { GuildPlayer } = require('./GuildPlayer');
const { criarRecurso } = require('./audio');
const { cortar } = require('../lib/format');

class MusicManager {
  constructor(config) {
    this.config = config;
    this.players = new Map();
    this.timersSaida = new Map();
  }

  obter(guildId) {
    return this.players.get(guildId) ?? null;
  }

  /** Entra no canal de voz (ou troca de canal) e devolve a fila do servidor. */
  async conectar(canalVoz, canalTexto) {
    const guildId = canalVoz.guild.id;
    let conexao = getVoiceConnection(guildId);
    if (!conexao || conexao.joinConfig.channelId !== canalVoz.id) {
      conexao = joinVoiceChannel({
        channelId: canalVoz.id,
        guildId,
        adapterCreator: canalVoz.guild.voiceAdapterCreator,
        selfDeaf: true,
      });
    }
    try {
      await entersState(conexao, VoiceConnectionStatus.Ready, 20000);
    } catch {
      conexao.destroy();
      throw new Error('Não consegui entrar no canal de voz. Confira as permissões de Conectar e Falar.');
    }

    let fila = this.players.get(guildId);
    if (!fila) {
      fila = this.criarFila(guildId);
      conexao.on(VoiceConnectionStatus.Disconnected, async () => {
        try {
          // Se for só uma troca de canal, a conexão volta sozinha.
          await Promise.race([
            entersState(conexao, VoiceConnectionStatus.Signalling, 5000),
            entersState(conexao, VoiceConnectionStatus.Connecting, 5000),
          ]);
        } catch {
          this.sair(guildId);
        }
      });
    }
    fila.canalTexto = canalTexto;
    conexao.subscribe(fila.player);
    this.cancelarSaida(guildId);
    return fila;
  }

  criarFila(guildId) {
    const player = createAudioPlayer({ behaviors: { noSubscriber: NoSubscriberBehavior.Pause } });
    const fila = new GuildPlayer({
      player,
      criarRecurso: (faixa, volume) => criarRecurso(faixa, volume, this.config),
      volume: this.config.defaultVolume,
      maxFila: this.config.maxQueue,
    });
    fila.on('tocando', (faixa) => {
      this.cancelarSaida(guildId);
      if (faixa.tipo === 'musica') this.avisar(fila, `🎶 Tocando agora: **${cortar(faixa.titulo, 120)}**`);
    });
    fila.on('vazia', () => this.agendarSaida(guildId, this.config.idleLeaveMinutes));
    fila.on('erro', (erro, faixa) => {
      console.warn(`Erro de áudio em ${guildId}: ${erro.message}`);
      if (faixa) this.avisar(fila, `⚠️ Não consegui tocar **${cortar(faixa.titulo, 100)}**, pulando.`);
    });
    this.players.set(guildId, fila);
    return fila;
  }

  avisar(fila, mensagem) {
    fila.canalTexto?.send(mensagem).catch(() => {});
  }

  agendarSaida(guildId, minutos) {
    this.cancelarSaida(guildId);
    const timer = setTimeout(() => this.sair(guildId), minutos * 60000);
    timer.unref();
    this.timersSaida.set(guildId, timer);
  }

  cancelarSaida(guildId) {
    clearTimeout(this.timersSaida.get(guildId));
    this.timersSaida.delete(guildId);
  }

  sair(guildId) {
    this.cancelarSaida(guildId);
    this.players.get(guildId)?.destruir();
    this.players.delete(guildId);
    getVoiceConnection(guildId)?.destroy();
  }

  /** Chamado quando alguém entra ou sai de um canal de voz: sai se o bot ficou sozinho. */
  verificarCanalVazio(guild) {
    const conexao = getVoiceConnection(guild.id);
    if (!conexao) return;
    const canal = guild.channels.cache.get(conexao.joinConfig.channelId);
    const pessoas = canal?.members?.filter((membro) => !membro.user.bot).size ?? 0;
    if (pessoas === 0) this.agendarSaida(guild.id, 1);
    else if (this.obter(guild.id)?.tocando) this.cancelarSaida(guild.id);
  }

  encerrarTudo() {
    for (const guildId of [...this.players.keys()]) this.sair(guildId);
  }
}

module.exports = { MusicManager };
