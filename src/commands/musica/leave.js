const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { getVoiceConnection } = require('@discordjs/voice');
const { efemero } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leave')
    .setDescription('Faz o bot sair do canal de voz')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    if (!getVoiceConnection(interaction.guildId)) {
      await interaction.reply(efemero('Não estou em nenhum canal de voz.'));
      return;
    }
    const canalBot = interaction.guild.members.me.voice.channelId;
    if (canalBot && interaction.member?.voice?.channelId !== canalBot) {
      await interaction.reply(efemero('Você precisa estar no mesmo canal de voz que eu.'));
      return;
    }
    music.sair(interaction.guildId);
    await interaction.reply('👋 Saí do canal de voz.');
  },
};
