const { SlashCommandBuilder, EmbedBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');
const { duracao, cortar } = require('../../lib/format');

const POR_PAGINA = 10;
const NOMES_REPETICAO = { off: 'desligada', faixa: 'música atual', fila: 'fila inteira' };

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Mostra a fila de músicas')
    .setContexts(InteractionContextType.Guild)
    .addIntegerOption((o) => o.setName('pagina').setDescription('Página da fila').setMinValue(1)),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    const paginas = Math.max(1, Math.ceil(fila.fila.length / POR_PAGINA));
    const pagina = Math.min(interaction.options.getInteger('pagina') ?? 1, paginas);
    const inicio = (pagina - 1) * POR_PAGINA;
    const linhas = fila.fila
      .slice(inicio, inicio + POR_PAGINA)
      .map((f, i) => `\`${inicio + i + 1}.\` ${cortar(f.titulo, 70)} \`${duracao(f.duracao)}\``);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('Fila de músicas')
      .setDescription(
        `**Tocando:** ${cortar(fila.atual.titulo, 90)}\n\n${linhas.join('\n') || 'Nenhuma música na fila.'}`,
      )
      .setFooter({
        text: `Página ${pagina}/${paginas} • ${fila.fila.length} na fila • volume ${fila.volume}% • repetição: ${NOMES_REPETICAO[fila.repeticao]}`,
      });
    await interaction.reply({ embeds: [embed] });
  },
};
