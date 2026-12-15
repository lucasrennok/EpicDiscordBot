const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { listarEfeitos, acharEfeito } = require('../../music/sounds');
const { canalDeVozDoUsuario, efemero } = require('../../music/checks');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sfx')
    .setDescription('Toca um efeito sonoro no seu canal de voz')
    .setContexts(InteractionContextType.Guild)
    .addStringOption((o) =>
      o
        .setName('efeito')
        .setDescription('Nome do efeito (comece a digitar para ver a lista)')
        .setRequired(true)
        .setAutocomplete(true),
    ),

  async autocomplete(interaction, { config }) {
    const digitado = interaction.options.getFocused().toLowerCase();
    const opcoes = listarEfeitos(config.soundsDir)
      .filter((e) => e.nome.includes(digitado))
      .slice(0, 25)
      .map((e) => ({ name: e.nome, value: e.nome }));
    await interaction.respond(opcoes);
  },

  async execute(interaction, { music, config }) {
    const efeito = acharEfeito(config.soundsDir, interaction.options.getString('efeito', true));
    if (!efeito) {
      const nomes = listarEfeitos(config.soundsDir).map((e) => e.nome);
      await interaction.reply(
        efemero(
          nomes.length ? `Efeito não encontrado. Disponíveis: ${nomes.join(', ')}` : 'Não há efeitos na pasta sounds/.',
        ),
      );
      return;
    }
    const canal = await canalDeVozDoUsuario(interaction);
    if (!canal) return;
    await interaction.deferReply();
    try {
      const fila = await music.conectar(canal, interaction.channel);
      const tocando = fila.tocando;
      fila.adicionar(
        [{ titulo: efeito.nome, arquivo: efeito.arquivo, duracao: 0, tipo: 'efeito', pedidoPor: interaction.user.id }],
        {
          primeiro: true,
        },
      );
      await interaction.editReply(
        tocando ? `🔉 **${efeito.nome}** toca logo depois desta música.` : `🔉 **${efeito.nome}**!`,
      );
    } catch (erro) {
      await interaction.editReply(erro.message);
    }
  },
};
