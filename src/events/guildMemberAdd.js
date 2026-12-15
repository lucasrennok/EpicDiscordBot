const { Events } = require('discord.js');
const { canalDoServidor } = require('../lib/guildSettings');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member, { settings, config }) {
    if (!config.welcomeMessages || !settings.get(member.guild.id).welcome) return;
    const canal = canalDoServidor(member.guild, settings, config.defaultChannelName);
    await canal?.send(`Bem-vindo(a), ${member}. Isso vai te custar um dólar. 💵`).catch(() => {});
  },
};
