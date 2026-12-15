const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor, efemero } = require('../../music/checks');
const { cortar } = require('../../lib/format');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove')
    .setDescription('Tira uma música da fila')
    .setContexts(InteractionContextType.Guild)
    .addIntegerOption((o) =>
      o.setName('posicao').setDescription('Posição na fila (veja no /queue)').setRequired(true).setMinValue(1),
    ),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    const removida = fila.remover(interaction.options.getInteger('posicao', true));
    if (!removida) {
      await interaction.reply(efemero(`Posição inválida. A fila tem ${fila.fila.length} música(s).`));
      return;
    }
    await interaction.reply(`🗑️ Tirei **${cortar(removida.titulo, 120)}** da fila.`);
  },
};
