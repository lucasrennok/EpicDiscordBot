// Ponto de entrada do bot.
const fs = require('node:fs');
const path = require('node:path');
const { Client, GatewayIntentBits } = require('discord.js');
const { carregarConfig } = require('./config');
const { carregarComandos } = require('./lib/commandLoader');
const { GuildSettings } = require('./lib/guildSettings');
const { iniciarHealthServer } = require('./lib/healthServer');
const { FreeGamesNotifier } = require('./freegames/notifier');
const { MusicManager } = require('./music/manager');
const { registrarComandos } = require('./deploy-commands');

const config = carregarConfig();
if (!config.token) {
  console.error('Falta o TOKEN do bot no arquivo .env (veja o .env.example).');
  process.exit(1);
}

const intents = [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates];
if (config.welcomeMessages) intents.push(GatewayIntentBits.GuildMembers); // intent privilegiada
const client = new Client({ intents });

const comandos = carregarComandos();
const settings = new GuildSettings(config.dataDir);
const ctx = {
  config,
  comandos,
  settings,
  music: new MusicManager(config),
  notifier: new FreeGamesNotifier({ client, config, settings }),
};

const pastaEventos = path.join(__dirname, 'events');
for (const arquivo of fs.readdirSync(pastaEventos).filter((f) => f.endsWith('.js'))) {
  const evento = require(path.join(pastaEventos, arquivo));
  const executar = (...args) => evento.execute(...args, ctx);
  if (evento.once) client.once(evento.name, executar);
  else client.on(evento.name, executar);
}

client.on('error', (erro) => console.error('Erro do cliente Discord:', erro.message));
process.on('unhandledRejection', (erro) => console.error('Promessa rejeitada sem tratamento:', erro));

let health = null;
if (config.port) health = iniciarHealthServer(config.port, client);

function desligar() {
  console.log('Desligando...');
  ctx.notifier.parar();
  ctx.music.encerrarTudo();
  health?.close();
  client.destroy().finally(() => process.exit(0));
}
process.once('SIGINT', desligar);
process.once('SIGTERM', desligar);

(async () => {
  if (config.deployOnStart && config.clientId) {
    await registrarComandos(config, comandos).catch((erro) =>
      console.warn(`Não registrei os comandos: ${erro.message}`),
    );
  }
  try {
    await client.login(config.token);
  } catch (erro) {
    const motivo = erro.code === 'TokenInvalid' ? 'o TOKEN do .env é inválido' : erro.message;
    console.error(`Não consegui entrar no Discord: ${motivo}`);
    if (/disallowed intents/i.test(erro.message)) {
      console.error('Ligue a "Server Members Intent" no Developer Portal ou use WELCOME_MESSAGES=false.');
    }
    process.exit(1);
  }
})();
