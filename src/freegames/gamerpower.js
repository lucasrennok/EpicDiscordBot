// Jogos grátis de outras lojas (Steam, GOG, itch.io...) pela API do GamerPower.
// A API é gratuita e pede crédito com link para https://www.gamerpower.com (feito nos embeds).
const { buscarJson } = require('./http');

// Nome usado no .env -> plataforma na API do GamerPower e nome exibido.
const PLATAFORMAS = {
  steam: { api: 'steam', nome: 'Steam' },
  gog: { api: 'gog', nome: 'GOG' },
  itchio: { api: 'itchio', nome: 'itch.io' },
  pc: { api: 'pc', nome: 'PC (outras lojas)' },
  ps5: { api: 'ps5', nome: 'PlayStation 5' },
  ps4: { api: 'ps4', nome: 'PlayStation 4' },
  xbox: { api: 'xbox-series-xs', nome: 'Xbox Series X|S' },
  switch: { api: 'switch', nome: 'Nintendo Switch' },
  android: { api: 'android', nome: 'Android' },
  ios: { api: 'ios', nome: 'iOS' },
};

function urlGamerPower(fontes) {
  const plataformas = fontes.map((f) => PLATAFORMAS[f]?.api).filter(Boolean);
  if (plataformas.length === 0) return null;
  return `https://www.gamerpower.com/api/filter?platform=${plataformas.join('+')}&type=game`;
}

/** Qual das fontes pedidas corresponde ao texto de plataformas do GamerPower ("PC, Steam"). */
function fonteDoItem(textoPlataformas, fontes) {
  const texto = (textoPlataformas || '').toLowerCase();
  const nomes = {
    steam: 'steam',
    gog: 'gog',
    itchio: 'itch.io',
    ps5: 'playstation 5',
    ps4: 'playstation 4',
    xbox: 'xbox series',
    switch: 'nintendo switch',
    android: 'android',
    ios: 'ios',
    pc: 'pc',
  };
  return fontes.find((f) => f !== 'pc' && texto.includes(nomes[f])) ?? (fontes.includes('pc') ? 'pc' : fontes[0]);
}

function normalizarGamerPower(resposta, fontes, agora = new Date()) {
  if (!Array.isArray(resposta)) return []; // sem sorteios ativos a API devolve um objeto de status
  const jogos = [];
  for (const item of resposta) {
    if (!item?.id || !item.title || item.status === 'Expired') continue;
    // Jogos da Epic já vêm da API oficial da Epic.
    if (/epic games store/i.test(item.platforms || '') && !/steam|gog|itch/i.test(item.platforms || '')) continue;
    const fim = item.end_date && item.end_date !== 'N/A' ? new Date(item.end_date.replace(' ', 'T')) : null;
    if (fim && !Number.isNaN(fim.getTime()) && fim < agora) continue;
    const fonte = fonteDoItem(item.platforms, fontes);
    jogos.push({
      id: `gamerpower:${item.id}`,
      fonte,
      plataforma: item.platforms || PLATAFORMAS[fonte]?.nome || 'PC',
      titulo: item.title.replace(/\s*\(([^)]*)\)\s*Giveaway$/i, '').replace(/\s*Giveaway$/i, ''),
      descricao: item.description || '',
      url: item.open_giveaway_url || item.gamerpower_url || 'https://www.gamerpower.com',
      imagem: item.image || null,
      miniatura: item.thumbnail || null,
      valor: item.worth && item.worth !== 'N/A' ? item.worth : null,
      inicio: item.published_date ? new Date(item.published_date.replace(' ', 'T')).toISOString() : null,
      fim: fim && !Number.isNaN(fim.getTime()) ? fim.toISOString() : null,
      status: 'agora',
      creditoGamerPower: true,
    });
  }
  return jogos;
}

async function buscarGamerPower(fontes) {
  const url = urlGamerPower(fontes);
  if (!url) return [];
  return normalizarGamerPower(await buscarJson(url), fontes);
}

module.exports = { buscarGamerPower, normalizarGamerPower, urlGamerPower, PLATAFORMAS };
