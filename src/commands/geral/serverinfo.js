const { SlashCommandBuilder, EmbedBuilder, time, ChannelType, InteractionContextType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Informações do servidor')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {
    const guild = interaction.guild;
    const canais = guild.channels.cache;
    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle(guild.name)
      .setThumbnail(guild.iconURL())
      .addFields(
        { name: 'Membros', value: String(guild.memberCount), inline: true },
        { name: 'Criado em', value: time(guild.createdAt, 'D'), inline: true },
        { name: 'Dono', value: `<@${guild.ownerId}>`, inline: true },
        {
          name: 'Canais de texto',
          value: String(canais.filter((c) => c.type === ChannelType.GuildText).size),
          inline: true,
        },
        {
          name: 'Canais de voz',
          value: String(canais.filter((c) => c.type === ChannelType.GuildVoice).size),
          inline: true,
        },
        { name: 'Cargos', value: String(guild.roles.cache.size - 1), inline: true },
        { name: 'Impulsos', value: String(guild.premiumSubscriptionCount ?? 0), inline: true },
      );
    await interaction.reply({ embeds: [embed] });
  },
};
