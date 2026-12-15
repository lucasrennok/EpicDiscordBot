// Verifica os jogos grátis de tempos em tempos e avisa nos servidores quando aparece um novo.
// Os jogos já avisados ficam em data/seen.json, para não repetir depois de reiniciar o bot.
const path = require('node:path');
const { PermissionFlagsBits } = require('discord.js');
const { JsonStore } = require('../lib/storage');
const { canalDoServidor } = require('../lib/guildSettings');
const { buscarJogosGratis } = require('./index');
const { embedDoJogo } = require('./embeds');

const DIAS_GUARDADOS = 120;

/**
 * Decide quais jogos são novos. Na primeira execução só memoriza (para não lotar o canal
 * com todos os jogos de uma vez); depois disso, avisa cada jogo uma única vez.
 */
function separarNovos(estado, jogos, agora = new Date()) {
  const ativos = jogos.filter((j) => j.status === 'agora');
  const novos = estado.iniciado ? ativos.filter((j) => !estado.vistos[j.id]) : [];
  for (const jogo of ativos) estado.vistos[jogo.id] ??= agora.toISOString();
  estado.iniciado = true;

  const limite = agora.getTime() - DIAS_GUARDADOS * 86400000;
  for (const [id, quando] of Object.entries(estado.vistos)) {
    if (new Date(quando).getTime() < limite) delete estado.vistos[id];
  }
  return novos;
}

class FreeGamesNotifier {
  constructor({ client, config, settings }) {
    this.client = client;
    this.config = config;
    this.settings = settings;
    this.store = new JsonStore(path.join(config.dataDir, 'seen.json'), { iniciado: false, vistos: {} });
    this.timer = null;
    this.rodando = false;
  }

  iniciar() {
    const intervalo = this.config.checkIntervalMinutes * 60000;
    setTimeout(() => this.verificar(), 10000).unref();
    this.timer = setInterval(() => this.verificar(), intervalo);
    this.timer.unref();
    console.log(
      `Avisos de jogos grátis: ${this.config.freeGamesSources.join(', ')} a cada ${this.config.checkIntervalMinutes} min.`,
    );
  }

  parar() {
    clearInterval(this.timer);
  }

  async verificar() {
    if (this.rodando) return;
    this.rodando = true;
    try {
      const { jogos, falhas } = await buscarJogosGratis(this.config.freeGamesSources);
      falhas.forEach((f) => console.warn(`Falha ao buscar jogos grátis (${f})`));
      if (falhas.length && jogos.length === 0) return; // não marca nada se tudo falhou

      const novos = this.store.atualizar((estado) => separarNovos(estado, jogos));
      if (novos.length) await this.avisar(novos);
    } catch (erro) {
      console.error('Erro ao verificar jogos grátis:', erro.message);
    } finally {
      this.rodando = false;
    }
  }

  async avisar(novos) {
    const embeds = novos.map(embedDoJogo);
    for (const guild of this.client.guilds.cache.values()) {
      if (!this.settings.get(guild.id).notifications) continue;
      const canal = canalDoServidor(guild, this.settings, this.config.defaultChannelName);
      if (!canal) continue;
      const permissoes = canal.permissionsFor(guild.members.me);
      if (!permissoes?.has([PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) continue;
      try {
        await canal.send({ content: '🎮 **Jogo grátis novo!**' });
        for (let i = 0; i < embeds.length; i += 10) {
          await canal.send({ embeds: embeds.slice(i, i + 10) });
        }
      } catch (erro) {
        console.warn(`Não consegui avisar no servidor ${guild.id}: ${erro.message}`);
      }
    }
  }
}

module.exports = { FreeGamesNotifier, separarNovos };
