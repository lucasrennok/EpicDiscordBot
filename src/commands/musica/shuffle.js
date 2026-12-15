const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('shuffle')
    .setDescription('Embaralha a fila')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    if (fila.fila.length < 2) {
      await interaction.reply('Precisa de pelo menos 2 músicas na fila para embaralhar.');
      return;
    }
    await interaction.reply(`🔀 Embaralhei ${fila.embaralhar()} músicas.`);
  },
};
