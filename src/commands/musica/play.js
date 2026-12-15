const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { buscarFaixas, YtDlpError } = require('../../music/ytdlp');
const { canalDeVozDoUsuario } = require('../../music/checks');
const { duracao, cortar } = require('../../lib/format');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Toca uma música pelo nome ou link (playlists também)')
    .setContexts(InteractionContextType.Guild)
    .addStringOption((o) =>
      o.setName('musica').setDescription('Nome da música ou link').setRequired(true).setMaxLength(500),
    ),

  async execute(interaction, { music, config }) {
    const canal = await canalDeVozDoUsuario(interaction);
    if (!canal) return;
    await interaction.deferReply();

    let faixas;
    try {
      faixas = await buscarFaixas(interaction.options.getString('musica', true), {
        ytdlpPath: config.ytdlpPath,
        busca: config.musicSearch,
        maxPlaylist: config.maxPlaylist,
        pedidoPor: interaction.user.id,
      });
    } catch (erro) {
      await interaction.editReply(erro instanceof YtDlpError ? erro.message : 'Não consegui buscar essa música.');
      return;
    }
    if (faixas.length === 0) {
      await interaction.editReply('Não encontrei nada com isso.');
      return;
    }

    const fila = await music.conectar(canal, interaction.channel);
    const estavaTocando = fila.tocando;
    const aceitas = fila.adicionar(faixas);
    if (aceitas === 0) {
      await interaction.editReply(`A fila está cheia (máximo de ${config.maxQueue} músicas).`);
      return;
    }
    if (faixas.length > 1) {
      await interaction.editReply(`📃 ${aceitas} músicas adicionadas à fila.`);
    } else if (estavaTocando) {
      await interaction.editReply(
        `➕ Na fila (posição ${fila.fila.length}): **${cortar(faixas[0].titulo, 120)}** \`${duracao(faixas[0].duracao)}\``,
      );
    } else {
      await interaction.editReply(
        `▶️ Começando: **${cortar(faixas[0].titulo, 120)}** \`${duracao(faixas[0].duracao)}\``,
      );
    }
  },
};
