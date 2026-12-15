const { SlashCommandBuilder, EmbedBuilder, time, InteractionContextType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Informações de um membro do servidor')
    .setContexts(InteractionContextType.Guild)
    .addUserOption((o) => o.setName('usuario').setDescription('De quem (padrão: você)')),

  async execute(interaction) {
    const usuario = interaction.options.getUser('usuario') ?? interaction.user;
    const membro = await interaction.guild.members.fetch(usuario.id).catch(() => null);
    const embed = new EmbedBuilder()
      .setColor(membro?.displayColor || 0x0099ff)
      .setTitle(usuario.displayName)
      .setThumbnail(usuario.displayAvatarURL())
      .addFields(
        { name: 'Usuário', value: usuario.tag, inline: true },
        { name: 'Conta criada', value: time(usuario.createdAt, 'D'), inline: true },
        { name: 'Entrou no servidor', value: membro?.joinedAt ? time(membro.joinedAt, 'D') : '—', inline: true },
      );
    if (membro) {
      const cargos = membro.roles.cache
        .filter((cargo) => cargo.id !== interaction.guild.id)
        .sort((a, b) => b.position - a.position)
        .map((cargo) => cargo.toString());
      embed.addFields({ name: `Cargos (${cargos.length})`, value: cargos.slice(0, 15).join(' ') || '—' });
    }
    await interaction.reply({ embeds: [embed] });
  },
};
