const { EmbedBuilder } = require('discord.js');

const urlEpicFreeGames =
  'https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions';

// Busca os jogos grátis e devolve como string (para comparar se mudou).
module.exports.getGamesStringify = async () => {
  try {
    const response = await fetch(urlEpicFreeGames);
    const data = await response.json();
    return JSON.stringify(data.data.Catalog.searchStore.elements);
  } catch {
    return 'ERROR';
  }
};

module.exports.run = async (client, message, args) => {
  const initialMessageSuccess = 'What would be better than a free game?';
  const initialMessageError = 'The API is updating...';
  const messagesThatWillSend = [initialMessageSuccess];

  let freeFlag = 'all';
  if (args.length > 1) {
    await message.channel.send('> Error: Too many arguments.');
    return;
  } else if (args.length === 1) {
    if (args[0] === 'all' || args[0] === 'now' || args[0] === 'next') {
      freeFlag = args[0];
    } else {
      await message.channel.send('> Error: Incorrect argument.');
      return;
    }
  }

  let freeGames = [];
  try {
    const response = await fetch(urlEpicFreeGames);
    const data = await response.json();
    freeGames = data.data.Catalog.searchStore.elements;
  } catch {
    await message.channel.send(initialMessageError);
    return;
  }

  for (const game of freeGames) {
    let startDate;
    let endDate;

    if (game.promotions !== null) {
      if (game.promotions.promotionalOffers.length !== 0) {
        startDate = new Date(game.promotions.promotionalOffers[0].promotionalOffers[0].startDate);
        endDate = new Date(game.promotions.promotionalOffers[0].promotionalOffers[0].endDate);
      } else if (game.promotions.upcomingPromotionalOffers.length !== 0) {
        startDate = new Date(game.promotions.upcomingPromotionalOffers[0].promotionalOffers[0].startDate);
        endDate = new Date(game.promotions.upcomingPromotionalOffers[0].promotionalOffers[0].endDate);
      }
    }

    // Sem datas válidas -> jogo provavelmente não está mais grátis.
    if (!startDate || !endDate) continue;

    const dateNow = new Date();
    if (dateNow < startDate && freeFlag === 'now') continue;
    if (dateNow > startDate && freeFlag === 'next') continue;

    let originalPrice = game.price?.totalPrice?.fmtPrice?.originalPrice ?? 'N/A';
    let discountPrice = game.price?.totalPrice?.fmtPrice?.discountPrice ?? 'N/A';
    if (originalPrice === '0') originalPrice = 'FREE';
    if (discountPrice === '0') discountPrice = 'FREE';

    const fmt = (d) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    const formatStartDate = fmt(startDate);
    const formatEndDate = fmt(endDate);
    const formatGameArriveDate = game.effectiveDate
      ? fmt(new Date(game.effectiveDate))
      : formatStartDate;

    let thumbnailImage = '';
    let gameImage = '';
    for (const img of game.keyImages || []) {
      if (img.type === 'OfferImageTall') gameImage = img.url;
      else if (img.type === 'OfferImageWide') thumbnailImage = img.url;
      else {
        gameImage = gameImage || img.url;
        thumbnailImage = thumbnailImage || img.url;
      }
    }

    const embedFreeGame = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle(game.title || 'Free game')
      .setAuthor({
        name: 'Epic Julius',
        iconURL: 'https://cdn.pixabay.com/photo/2020/05/08/10/10/symbol-5145011_960_720.png',
      })
      .addFields(
        { name: 'Start Date', value: formatStartDate, inline: true },
        { name: 'End Date', value: formatEndDate, inline: true },
        { name: '​', value: '​', inline: true },
        { name: 'Original Price:', value: String(originalPrice), inline: true },
        { name: 'Discount Price:', value: String(discountPrice), inline: true }
      )
      .setTimestamp()
      .setFooter({ text: 'Game arrived/arrives in Epic Games: ' + formatGameArriveDate });

    if (game.description) embedFreeGame.setDescription(game.description);
    if (game.productSlug) {
      embedFreeGame.setURL('https://www.epicgames.com/store/pt-BR/product/' + game.productSlug);
    }
    if (thumbnailImage) embedFreeGame.setThumbnail(encodeURI(thumbnailImage));
    if (gameImage) embedFreeGame.setImage(encodeURI(gameImage));

    messagesThatWillSend.push(embedFreeGame);
  }

  if (messagesThatWillSend.length === 1) {
    await message.channel.send(initialMessageError);
    return;
  }

  for (const msg of messagesThatWillSend) {
    if (typeof msg === 'string') {
      await message.channel.send(msg);
    } else {
      await message.channel.send({ embeds: [msg] });
    }
  }
};
