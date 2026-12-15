const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const TITULOS = {
  geral: '🧰 Geral',
  jogos: '🎮 Jogos grátis',
  musica: '🎶 Música',
  sons: '🔉 Efeitos sonoros',
  moderacao: '🛡️ Moderação',
  config: '⚙️ Configuração',
};

module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('Lista todos os comandos'),

  async execute(interaction, { comandos, config }) {
    const porCategoria = new Map();
    for (const comando of comandos.values()) {
      const lista = porCategoria.get(comando.categoria) ?? [];
      lista.push(`\`/${comando.data.name}\` ${comando.data.description}`);
      porCategoria.set(comando.categoria, lista);
    }
    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle('Comandos do EpicJulius')
      .setDescription(
        `Os jogos grátis novos são avisados no canal escolhido com \`/config canal\` ` +
          `(ou num canal chamado **#${config.defaultChannelName}**).`,
      );
    for (const categoria of Object.keys(TITULOS)) {
      const lista = porCategoria.get(categoria);
      if (lista) embed.addFields({ name: TITULOS[categoria], value: lista.join('\n').slice(0, 1024) });
    }
    await interaction.reply({ embeds: [embed] });
  },
};
