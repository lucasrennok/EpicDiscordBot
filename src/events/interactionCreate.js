const { Events, MessageFlags } = require('discord.js');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, ctx) {
    if (!interaction.isChatInputCommand() && !interaction.isAutocomplete()) return;
    const comando = ctx.comandos.get(interaction.commandName);
    if (!comando) return;

    if (interaction.isAutocomplete()) {
      await comando.autocomplete?.(interaction, ctx).catch(() => {});
      return;
    }
    try {
      await comando.execute(interaction, ctx);
    } catch (erro) {
      console.error(`Erro no /${interaction.commandName}:`, erro);
      const resposta = { content: '⚠️ Algo deu errado ao rodar esse comando.', flags: MessageFlags.Ephemeral };
      if (interaction.deferred || interaction.replied) await interaction.followUp(resposta).catch(() => {});
      else await interaction.reply(resposta).catch(() => {});
    }
  },
};
