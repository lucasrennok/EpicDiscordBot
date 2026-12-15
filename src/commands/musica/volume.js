const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Mostra ou muda o volume da música (0 a 100)')
    .setContexts(InteractionContextType.Guild)
    .addIntegerOption((o) =>
      o.setName('valor').setDescription('Novo volume, de 0 a 100').setMinValue(0).setMaxValue(100),
    ),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music, { precisaTocar: false });
    if (!fila) return;
    const valor = interaction.options.getInteger('valor');
    if (valor === null) {
      await interaction.reply(`🔊 Volume atual: **${fila.volume}%**`);
      return;
    }
    await interaction.reply(`🔊 Volume em **${fila.definirVolume(valor)}%**`);
  },
};
