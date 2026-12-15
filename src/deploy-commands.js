// Registra os slash commands no Discord. Com GUILD_ID, registra só nesse servidor (aparece na hora,
// bom para testar); sem ele, registra em todos os servidores (pode levar até 1 hora para aparecer).
const { REST, Routes } = require('discord.js');
const { carregarConfig } = require('./config');
const { carregarComandos } = require('./lib/commandLoader');

async function registrarComandos(config = carregarConfig(), comandos = carregarComandos()) {
  if (!config.token || !config.clientId) {
    throw new Error('Preencha TOKEN e CLIENT_ID no .env para registrar os comandos.');
  }
  const corpo = [...comandos.values()].map((comando) => comando.data.toJSON());
  const rest = new REST().setToken(config.token);
  const rota = config.guildId
    ? Routes.applicationGuildCommands(config.clientId, config.guildId)
    : Routes.applicationCommands(config.clientId);
  await rest.put(rota, { body: corpo });
  console.log(
    `${corpo.length} comandos registrados ${config.guildId ? 'no servidor de teste' : 'em todos os servidores'}.`,
  );
}

if (require.main === module) {
  registrarComandos().catch((erro) => {
    console.error(erro.message);
    process.exitCode = 1;
  });
}

module.exports = { registrarComandos };
