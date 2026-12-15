const { Events } = require('discord.js');

module.exports = {
  name: Events.GuildDelete,
  async execute(guild, { settings, music }) {
    music.sair(guild.id);
    settings.remove(guild.id);
  },
};
