const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pause')
    .setDescription('Pausa a música')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    await interaction.reply(fila.pausar() ? '⏸️ Pausado. Use /resume para continuar.' : 'Já está pausado.');
  },
};
