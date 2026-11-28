require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const { Client, Collection, GatewayIntentBits, Events } = require('discord.js');

const config = require('./config.json'); // bot prefix

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Carrega os comandos da pasta commands/
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(file.replace('.js', ''), command);
}

// Quando o bot fica pronto
client.once(Events.ClientReady, (readyClient) => {
  console.log(`Bot successfully started as ${readyClient.user.tag}`);
});

// Quando entra um novo membro no servidor
client.on(Events.GuildMemberAdd, (member) => {
  const channel = member.guild.channels.cache.find((ch) => ch.name === 'julius');
  if (!channel) return;
  channel.send(`Welcome, ${member}. It will cost you a dollar.`);
});

// Quando alguém envia uma mensagem
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return; // ignora DMs
  if (!message.content.startsWith(config.prefix)) return;

  const args = message.content.slice(config.prefix.length).trim().split(/ +/g);
  const commandName = args.shift().toLowerCase();

  const command = client.commands.get(commandName);
  if (!command) {
    await message.channel.send('> Type $help to get the available commands.');
    return;
  }

  try {
    await command.run(client, message, args);
  } catch (err) {
    console.error(err);
    await message.channel.send('> Something went wrong running that command.');
  }
});

// -------------------------------------------------------------------------
// Servidor HTTP de keep-alive: a cada GET verifica se há novos jogos grátis
// e, se houver, envia automaticamente para o canal 'julius' de cada servidor.
// -------------------------------------------------------------------------
const app = express();
let freeEpicGamesSaved = 'Without games saved';

app.get('/', async (request, response) => {
  const ping = new Date();
  console.log(`Ping received at ${ping.toISOString()}`);

  try {
    const seeker = require('./commands/free.js');
    const findNewGames = await seeker.getGamesStringify();

    if (freeEpicGamesSaved !== findNewGames) {
      freeEpicGamesSaved = findNewGames;
      const freeCommand = require('./commands/free.js');
      for (const guild of client.guilds.cache.values()) {
        const channel = guild.channels.cache.find((ch) => ch.name === 'julius');
        if (channel) {
          await freeCommand.run(client, { channel }, []);
        }
      }
    }
  } catch (err) {
    console.error('Error while checking free games:', err.message);
  }

  response.sendStatus(200);
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => console.log(`Keep-alive server listening on port ${PORT}`));

// Login com o token do bot (mantido em segredo no arquivo .env)
client.login(process.env.TOKEN);
