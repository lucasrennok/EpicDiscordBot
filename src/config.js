// Lê as configurações do arquivo .env e do ambiente, com valores padrão seguros.
require('dotenv').config({ quiet: true });

const path = require('node:path');

function inteiro(nome, padrao, min, max) {
  const bruto = process.env[nome];
  if (bruto === undefined || bruto === '') return padrao;
  const valor = Number(bruto);
  if (!Number.isInteger(valor) || valor < min || valor > max) {
    throw new Error(`${nome} precisa ser um número inteiro entre ${min} e ${max}.`);
  }
  return valor;
}

function booleano(nome, padrao) {
  const bruto = (process.env[nome] ?? '').trim().toLowerCase();
  if (bruto === '') return padrao;
  return ['1', 'true', 'sim', 'yes', 'on'].includes(bruto);
}

function lista(nome, padrao) {
  const bruto = process.env[nome];
  const itens = (bruto === undefined || bruto.trim() === '' ? padrao : bruto)
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(itens)];
}

function carregarConfig() {
  const raiz = path.join(__dirname, '..');
  return {
    token: process.env.TOKEN ?? '',
    clientId: process.env.CLIENT_ID ?? '',
    guildId: process.env.GUILD_ID ?? '',
    deployOnStart: booleano('DEPLOY_ON_START', true),
    port: inteiro('PORT', 0, 0, 65535),

    dataDir: path.resolve(raiz, process.env.DATA_DIR || 'data'),
    soundsDir: path.resolve(raiz, process.env.SOUNDS_DIR || 'sounds'),

    defaultChannelName: (process.env.DEFAULT_CHANNEL_NAME || 'julius').trim(),
    welcomeMessages: booleano('WELCOME_MESSAGES', true),

    freeGamesSources: lista('FREE_GAMES_SOURCES', 'epic,steam,gog'),
    checkIntervalMinutes: inteiro('CHECK_INTERVAL_MINUTES', 30, 5, 1440),

    ytdlpPath: process.env.YTDLP_PATH || 'yt-dlp',
    ffmpegPath: process.env.FFMPEG_PATH || '',
    musicSearch: (process.env.MUSIC_SEARCH || 'ytsearch').trim(),
    defaultVolume: inteiro('MUSIC_DEFAULT_VOLUME', 50, 1, 100),
    maxQueue: inteiro('MUSIC_MAX_QUEUE', 100, 1, 500),
    maxPlaylist: inteiro('MUSIC_MAX_PLAYLIST', 25, 1, 100),
    idleLeaveMinutes: inteiro('IDLE_LEAVE_MINUTES', 5, 1, 120),
  };
}

module.exports = { carregarConfig };
