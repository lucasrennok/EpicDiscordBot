const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Mostra o avatar de alguém em tamanho grande')
    .addUserOption((o) => o.setName('usuario').setDescription('De quem (padrão: você)')),

  async execute(interaction) {
    const usuario = interaction.options.getUser('usuario') ?? interaction.user;
    const url = usuario.displayAvatarURL({ size: 1024 });
    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle(`Avatar de ${usuario.displayName}`)
      .setURL(url)
      .setImage(url);
    await interaction.reply({ embeds: [embed] });
  },
};
