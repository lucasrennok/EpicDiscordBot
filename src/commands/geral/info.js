const { SlashCommandBuilder, EmbedBuilder, version } = require('discord.js');
const { tempoLigado } = require('../../lib/format');

module.exports = {
  data: new SlashCommandBuilder().setName('info').setDescription('Informações sobre o bot'),

  async execute(interaction, { config }) {
    const client = interaction.client;
    const memoria = Math.round(process.memoryUsage().rss / 1024 / 1024);
    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle(client.user.username)
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: 'Ligado há', value: tempoLigado(client.uptime ?? 0), inline: true },
        { name: 'Servidores', value: String(client.guilds.cache.size), inline: true },
        { name: 'Ping', value: `${client.ws.ping} ms`, inline: true },
        { name: 'Memória', value: `${memoria} MB`, inline: true },
        { name: 'Versões', value: `Node ${process.version} • discord.js ${version}`, inline: true },
        { name: 'Jogos grátis de', value: config.freeGamesSources.join(', '), inline: true },
      )
      .setFooter({ text: 'github.com/lucasrennok/EpicDiscordBot' });
    await interaction.reply({ embeds: [embed] });
  },
};
