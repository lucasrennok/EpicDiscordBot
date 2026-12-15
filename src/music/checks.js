// Verificações comuns dos comandos de música.
const { MessageFlags, PermissionFlagsBits } = require('discord.js');

const efemero = (content) => ({ content, flags: MessageFlags.Ephemeral });

/** Canal de voz de quem usou o comando, ou responde com o motivo e devolve null. */
async function canalDeVozDoUsuario(interaction) {
  const canal = interaction.member?.voice?.channel;
  if (!canal) {
    await interaction.reply(efemero('Entre em um canal de voz primeiro.'));
    return null;
  }
  const permissoes = canal.permissionsFor(interaction.guild.members.me);
  if (!permissoes?.has([PermissionFlagsBits.Connect, PermissionFlagsBits.Speak])) {
    await interaction.reply(efemero('Não tenho permissão para entrar e falar nesse canal.'));
    return null;
  }
  return canal;
}

/** Fila do servidor, exigindo que a pessoa esteja no mesmo canal que o bot. */
async function filaDoServidor(interaction, music, { precisaTocar = true } = {}) {
  const fila = music.obter(interaction.guildId);
  if (!fila || (precisaTocar && !fila.tocando)) {
    await interaction.reply(efemero('Não tem nada tocando agora.'));
    return null;
  }
  const canalBot = interaction.guild.members.me.voice.channelId;
  if (canalBot && interaction.member?.voice?.channelId !== canalBot) {
    await interaction.reply(efemero('Você precisa estar no mesmo canal de voz que eu.'));
    return null;
  }
  return fila;
}

module.exports = { canalDeVozDoUsuario, filaDoServidor, efemero };
