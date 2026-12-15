const { SlashCommandBuilder, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { efemero } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Apaga as últimas mensagens do canal (até 100, com menos de 14 dias)')
    .setContexts(InteractionContextType.Guild)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption((o) =>
      o
        .setName('quantidade')
        .setDescription('Quantas mensagens apagar')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100),
    ),

  async execute(interaction) {
    const permissoes = interaction.channel.permissionsFor(interaction.guild.members.me);
    if (!permissoes?.has(PermissionFlagsBits.ManageMessages)) {
      await interaction.reply(efemero('Preciso da permissão Gerenciar Mensagens neste canal.'));
      return;
    }
    const apagadas = await interaction.channel.bulkDelete(interaction.options.getInteger('quantidade', true), true);
    await interaction.reply(efemero(`🧹 Apaguei ${apagadas.size} mensagem(ns).`));
  },
};
