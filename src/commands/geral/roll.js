const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roll')
    .setDescription('Rola dados (ex.: 2 dados de 20 lados)')
    .addIntegerOption((o) =>
      o.setName('lados').setDescription('Lados de cada dado (padrão: 6)').setMinValue(2).setMaxValue(1000),
    )
    .addIntegerOption((o) =>
      o.setName('quantidade').setDescription('Quantos dados (padrão: 1)').setMinValue(1).setMaxValue(20),
    ),

  async execute(interaction) {
    const lados = interaction.options.getInteger('lados') ?? 6;
    const quantidade = interaction.options.getInteger('quantidade') ?? 1;
    const resultados = Array.from({ length: quantidade }, () => 1 + Math.floor(Math.random() * lados));
    const total = resultados.reduce((a, b) => a + b, 0);
    const detalhe = quantidade > 1 ? ` (${resultados.join(' + ')})` : '';
    await interaction.reply(`🎲 ${quantidade}d${lados}: **${total}**${detalhe}`);
  },
};
