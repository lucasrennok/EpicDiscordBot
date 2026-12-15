const { Events } = require('discord.js');

module.exports = {
  name: Events.VoiceStateUpdate,
  async execute(antes, depois, { music }) {
    // Se o próprio bot foi desconectado à força, limpa a fila.
    if (antes.member?.id === antes.client.user.id && antes.channelId && !depois.channelId) {
      music.sair(antes.guild.id);
      return;
    }
    music.verificarCanalVazio(depois.guild);
  },
};
