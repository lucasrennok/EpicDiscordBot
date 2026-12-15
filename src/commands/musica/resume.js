const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Continua a música pausada')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    await interaction.reply(fila.continuar() ? '▶️ Continuando.' : 'A música não está pausada.');
  },
};
