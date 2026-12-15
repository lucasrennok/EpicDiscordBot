const { SlashCommandBuilder } = require('discord.js');
const frases = require('../../data/frases.json');

module.exports = {
  data: new SlashCommandBuilder().setName('speak').setDescription('O Julius fala uma das frases dele'),

  async execute(interaction) {
    const frase = frases[Math.floor(Math.random() * frases.length)];
    await interaction.reply(`> ${frase}`);
  },
};
