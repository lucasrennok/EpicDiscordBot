const { SlashCommandBuilder, InteractionContextType } = require('discord.js');
const { filaDoServidor } = require('../../music/checks');

const RESPOSTAS = {
  off: '➡️ Repetição desligada.',
  faixa: '🔂 Repetindo a música atual.',
  fila: '🔁 Repetindo a fila inteira.',
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Repete a música atual ou a fila')
    .setContexts(InteractionContextType.Guild)
    .addStringOption((o) =>
      o
        .setName('modo')
        .setDescription('O que repetir')
        .setRequired(true)
        .addChoices(
          { name: 'Desligar', value: 'off' },
          { name: 'Música atual', value: 'faixa' },
          { name: 'Fila inteira', value: 'fila' },
        ),
    ),

  async execute(interaction, { music }) {
    const fila = await filaDoServidor(interaction, music);
    if (!fila) return;
    const modo = fila.definirRepeticao(interaction.options.getString('modo', true));
    await interaction.reply(RESPOSTAS[modo]);
  },
};
