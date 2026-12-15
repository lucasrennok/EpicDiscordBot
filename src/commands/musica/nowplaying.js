const { SlashCommandBuilder, EmbedBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');
const { duracao, cortar } = require('../../lib/format');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Mostra a música que está tocando')
    .setContexts(InteractionContextType.Guild),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    const faixa = fila.atual;
    const tocado = Math.floor((fila.recurso?.playbackDuration ?? 0) / 1000);
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setAuthor({ name: fila.pausado ? '⏸️ Pausado' : '🎶 Tocando agora' })
      .setTitle(cortar(faixa.titulo, 256))
      .setDescription(`\`${duracao(tocado)} / ${duracao(faixa.duracao)}\``)
      .addFields(
        { name: 'Pedido por', value: faixa.pedidoPor ? `<@${faixa.pedidoPor}>` : '—', inline: true },
        { name: 'Volume', value: `${fila.volume}%`, inline: true },
        { name: 'Próxima', value: fila.fila[0] ? cortar(fila.fila[0].titulo, 60) : '—', inline: true },
      );
    if (faixa.url) embed.setURL(faixa.url);
    if (faixa.miniatura) embed.setThumbnail(faixa.miniatura);
    await interaction.reply({ embeds: [embed] });
  },
};
