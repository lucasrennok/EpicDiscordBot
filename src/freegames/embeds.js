// Monta o card (embed) de cada jogo grátis.
const { EmbedBuilder } = require('discord.js');
const { data, cortar } = require('../lib/format');

const CORES = { epic: 0x2a2a2a, steam: 0x1b2838, gog: 0x86328a, itchio: 0xfa5c5c };

function embedDoJogo(jogo) {
  const embed = new EmbedBuilder()
    .setColor(CORES[jogo.fonte] ?? 0x0099ff)
    .setTitle(cortar(jogo.titulo, 256))
    .setURL(jogo.url)
    .setAuthor({ name: `Grátis na ${jogo.plataforma}`.slice(0, 256) })
    .addFields(
      {
        name: jogo.status === 'agora' ? 'Grátis até' : 'Fica grátis em',
        value: jogo.status === 'agora' ? data(jogo.fim) : data(jogo.inicio),
        inline: true,
      },
      { name: 'Preço normal', value: jogo.valor || '—', inline: true },
    );
  if (jogo.descricao) embed.setDescription(cortar(jogo.descricao, 350));
  if (jogo.imagem) embed.setImage(encodeURI(jogo.imagem));
  if (jogo.miniatura && jogo.miniatura !== jogo.imagem) embed.setThumbnail(encodeURI(jogo.miniatura));
  if (jogo.creditoGamerPower) {
    embed.setFooter({ text: 'Dados: GamerPower.com' }).setAuthor({
      name: `Grátis na ${jogo.plataforma}`.slice(0, 256),
      url: 'https://www.gamerpower.com',
    });
  }
  return embed;
}

module.exports = { embedDoJogo };
