const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('coinflip').setDescription('Cara ou coroa'),

  async execute(interaction) {
    await interaction.reply(Math.random() < 0.5 ? '🪙 **Cara!**' : '🪙 **Coroa!**');
  },
};
