// Configuração de cada servidor: canal dos avisos e o que fica ligado.
const path = require('node:path');
const { JsonStore } = require('./storage');

const PADRAO = { channelId: null, notifications: true, welcome: true };

class GuildSettings {
  constructor(dataDir) {
    this.store = new JsonStore(path.join(dataDir, 'guilds.json'), {});
  }

  get(guildId) {
    return { ...PADRAO, ...(this.store.ler()[guildId] ?? {}) };
  }

  set(guildId, alteracoes) {
    return this.store.atualizar((dados) => {
      dados[guildId] = { ...this.get(guildId), ...alteracoes };
      return dados[guildId];
    });
  }

  remove(guildId) {
    this.store.atualizar((dados) => {
      delete dados[guildId];
    });
  }
}

/** Canal onde o bot fala: o configurado com /config canal ou, se não houver, o de nome padrão. */
function canalDoServidor(guild, settings, nomePadrao) {
  const { channelId } = settings.get(guild.id);
  const configurado = channelId ? guild.channels.cache.get(channelId) : null;
  if (configurado?.isTextBased()) return configurado;
  return guild.channels.cache.find((canal) => canal.isTextBased() && canal.name === nomePadrao) ?? null;
}

module.exports = { GuildSettings, canalDoServidor };
