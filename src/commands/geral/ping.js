const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('ping').setDescription('Pong! Mostra a latência do bot'),

  async execute(interaction) {
    const resposta = await interaction.reply({ content: 'Ping?', withResponse: true });
    const ida = resposta.resource.message.createdTimestamp - interaction.createdTimestamp;
    const ws = interaction.client.ws.ping;
    await interaction.editReply(
      `🏓 Pong! Resposta: **${ida} ms** • Conexão com o Discord: **${ws >= 0 ? `${ws} ms` : 'medindo...'}**`,
    );
  },
};
