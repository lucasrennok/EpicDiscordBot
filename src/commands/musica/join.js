const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { canalDeVozDoUsuario } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('join')
    .setDescription('Faz o bot entrar no seu canal de voz')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    const canal = await canalDeVozDoUsuario(interaction);
    if (!canal) return;
    await interaction.deferReply();
    try {
      const fila = await music.conectar(canal, interaction.channel);
      if (!fila.tocando) music.agendarSaida(interaction.guildId, music.config.idleLeaveMinutes);
      await interaction.editReply(`🔊 Entrei em **${canal.name}**.`);
    } catch (erro) {
      await interaction.editReply(erro.message);
    }
  },
};
