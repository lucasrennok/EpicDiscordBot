const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Para a música e limpa a fila')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music, { precisaTocar: false });
    if (!fila) return;
    fila.parar();
    await interaction.reply('⏹️ Parei e limpei a fila.');
  },
};
