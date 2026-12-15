const { SlashCommandBuilder } = require('discord.js');
const { buscarJogosGratis, FONTES_VALIDAS } = require('../../freegames');
const { embedDoJogo } = require('../../freegames/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('free')
    .setDescription('Mostra os jogos grátis do momento')
    .addStringOption((o) =>
      o
        .setName('plataforma')
        .setDescription('De qual loja (padrão: as configuradas no bot)')
        .addChoices(
          { name: 'Todas configuradas', value: 'todas' },
          { name: 'Epic Games Store', value: 'epic' },
          { name: 'Steam', value: 'steam' },
          { name: 'GOG', value: 'gog' },
          { name: 'itch.io', value: 'itchio' },
          { name: 'PC (outras lojas)', value: 'pc' },
          { name: 'PlayStation', value: 'ps5' },
          { name: 'Xbox', value: 'xbox' },
          { name: 'Nintendo Switch', value: 'switch' },
          { name: 'Android', value: 'android' },
        ),
    )
    .addStringOption((o) =>
      o
        .setName('quando')
        .setDescription('Grátis agora ou os próximos (só a Epic avisa antes)')
        .addChoices(
          { name: 'Agora e em breve', value: 'tudo' },
          { name: 'Só agora', value: 'agora' },
          { name: 'Só em breve', value: 'em_breve' },
        ),
    ),

  async execute(interaction, { config }) {
    const plataforma = interaction.options.getString('plataforma') ?? 'todas';
    const quando = interaction.options.getString('quando') ?? 'tudo';
    const fontes = plataforma === 'todas' ? config.freeGamesSources : [plataforma];
    await interaction.deferReply();

    const { jogos, falhas } = await buscarJogosGratis(fontes.filter((f) => FONTES_VALIDAS.includes(f)));
    const filtrados = jogos
      .filter((j) => quando === 'tudo' || j.status === quando)
      .sort((a, b) => (a.status === b.status ? 0 : a.status === 'agora' ? -1 : 1));

    if (filtrados.length === 0) {
      await interaction.editReply(
        falhas.length
          ? 'As lojas não responderam agora. Tente de novo em alguns minutos.'
          : 'Nenhum jogo grátis encontrado agora.',
      );
      return;
    }
    const embeds = filtrados.slice(0, 10).map(embedDoJogo);
    const extra = filtrados.length > 10 ? ` (mostrando 10 de ${filtrados.length})` : '';
    await interaction.editReply({ content: `🎮 **Melhor que um jogo de graça? Só dois!**${extra}`, embeds });
  },
};
