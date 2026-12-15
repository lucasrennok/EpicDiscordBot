const { Events, ActivityType } = require('discord.js');

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client, ctx) {
    console.log(`Bot ligado como ${client.user.tag} em ${client.guilds.cache.size} servidor(es).`);
    client.user.setActivity('/help • jogos grátis', { type: ActivityType.Watching });
    ctx.notifier.iniciar();
  },
};
