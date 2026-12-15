const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');
const { cortar } = require('../../lib/format');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Pula para a próxima música')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    const pulada = fila.pular();
    await interaction.reply(`⏭️ Pulei **${cortar(pulada.titulo, 120)}**.`);
  },
};
