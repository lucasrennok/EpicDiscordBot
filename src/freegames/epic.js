// Jogos grátis da Epic Games Store, pela API pública da própria loja.
const { buscarJson } = require('./http');

const URL_EPIC =
  'https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=pt-BR&country=BR&allowCountries=BR';

/** Primeira oferta 100% grátis de uma lista de promoções da Epic. */
function ofertaGratis(grupos) {
  for (const grupo of grupos ?? []) {
    for (const oferta of grupo.promotionalOffers ?? []) {
      if (oferta.discountSetting?.discountPercentage === 0) return oferta;
    }
  }
  return null;
}

function slugDoJogo(jogo) {
  return (
    jogo.offerMappings?.find((m) => m.pageSlug)?.pageSlug ||
    jogo.catalogNs?.mappings?.find((m) => m.pageSlug)?.pageSlug ||
    (jogo.productSlug && jogo.productSlug !== '[]' ? jogo.productSlug.replace(/\/home$/, '') : null)
  );
}

function imagens(jogo) {
  const porTipo = Object.fromEntries((jogo.keyImages ?? []).map((img) => [img.type, img.url]));
  return {
    imagem: porTipo.OfferImageWide || porTipo.DieselStoreFrontWide || porTipo.Thumbnail || null,
    miniatura: porTipo.Thumbnail || porTipo.OfferImageTall || null,
  };
}

/** Transforma a resposta da API da Epic na lista de jogos grátis (agora e em breve). */
function normalizarEpic(resposta, agora = new Date()) {
  const elementos = resposta?.data?.Catalog?.searchStore?.elements ?? [];
  const jogos = [];
  for (const jogo of elementos) {
    if (!jogo?.title || /mystery game/i.test(jogo.title)) continue;
    const atual = ofertaGratis(jogo.promotions?.promotionalOffers);
    const futura = ofertaGratis(jogo.promotions?.upcomingPromotionalOffers);
    const oferta = atual ?? futura;
    if (!oferta) continue;

    const inicio = new Date(oferta.startDate);
    const fim = new Date(oferta.endDate);
    if (fim < agora) continue;
    const slug = slugDoJogo(jogo);
    const { imagem, miniatura } = imagens(jogo);

    jogos.push({
      id: `epic:${jogo.id}:${oferta.startDate}`,
      fonte: 'epic',
      plataforma: 'Epic Games Store',
      titulo: jogo.title,
      descricao: jogo.description || '',
      url: slug ? `https://store.epicgames.com/pt-BR/p/${slug}` : 'https://store.epicgames.com/pt-BR/free-games',
      imagem,
      miniatura,
      valor: jogo.price?.totalPrice?.fmtPrice?.originalPrice || null,
      inicio: inicio.toISOString(),
      fim: fim.toISOString(),
      status: atual && inicio <= agora ? 'agora' : 'em_breve',
    });
  }
  return jogos;
}

async function buscarEpic() {
  return normalizarEpic(await buscarJson(URL_EPIC));
}

module.exports = { buscarEpic, normalizarEpic, URL_EPIC };
