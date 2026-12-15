const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
} = require('discord.js');
const { efemero } = require('../../music/checks');
const { canalDoServidor } = require('../../lib/guildSettings');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('config')
    .setDescription('Configura o bot neste servidor')
    .setContexts(InteractionContextType.Guild)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s
        .setName('canal')
        .setDescription('Canal onde avisar jogos grátis e dar boas-vindas')
        .addChannelOption((o) =>
          o
            .setName('canal')
            .setDescription('Canal de texto')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement),
        ),
    )
    .addSubcommand((s) =>
      s
        .setName('avisos')
        .setDescription('Liga ou desliga os avisos automáticos de jogos grátis')
        .addBooleanOption((o) => o.setName('ativo').setDescription('Avisar jogos grátis novos?').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('boasvindas')
        .setDescription('Liga ou desliga a mensagem de boas-vindas')
        .addBooleanOption((o) => o.setName('ativo').setDescription('Dar boas-vindas a quem entra?').setRequired(true)),
    )
    .addSubcommand((s) => s.setName('ver').setDescription('Mostra a configuração atual')),

  async execute(interaction, { settings, config }) {
    const guildId = interaction.guildId;
    const sub = interaction.options.getSubcommand();

    if (sub === 'canal') {
      const canal = interaction.options.getChannel('canal', true);
      const permissoes = canal.permissionsFor(interaction.guild.members.me);
      if (!permissoes?.has([PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
        await interaction.reply(
          efemero(`Não consigo enviar mensagens com cards em ${canal}. Confira minhas permissões lá.`),
        );
        return;
      }
      settings.set(guildId, { channelId: canal.id });
      await interaction.reply(efemero(`✅ Avisos e boas-vindas agora vão para ${canal}.`));
      return;
    }
    if (sub === 'avisos') {
      const ativo = interaction.options.getBoolean('ativo', true);
      settings.set(guildId, { notifications: ativo });
      await interaction.reply(
        efemero(ativo ? '✅ Avisos de jogos grátis ligados.' : '🔕 Avisos de jogos grátis desligados.'),
      );
      return;
    }
    if (sub === 'boasvindas') {
      const ativo = interaction.options.getBoolean('ativo', true);
      settings.set(guildId, { welcome: ativo });
      const aviso = config.welcomeMessages
        ? ''
        : '\n(As boas-vindas estão desligadas no bot inteiro, em WELCOME_MESSAGES.)';
      await interaction.reply(efemero((ativo ? '✅ Boas-vindas ligadas.' : '🔕 Boas-vindas desligadas.') + aviso));
      return;
    }

    const atual = settings.get(guildId);
    const canal = canalDoServidor(interaction.guild, settings, config.defaultChannelName);
    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle('Configuração do servidor')
      .addFields(
        {
          name: 'Canal',
          value: canal ? canal.toString() : `nenhum (crie #${config.defaultChannelName} ou use /config canal)`,
        },
        { name: 'Avisos de jogos grátis', value: atual.notifications ? 'ligados' : 'desligados', inline: true },
        {
          name: 'Boas-vindas',
          value: atual.welcome && config.welcomeMessages ? 'ligadas' : 'desligadas',
          inline: true,
        },
        { name: 'Lojas verificadas', value: config.freeGamesSources.join(', '), inline: true },
      );
    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
