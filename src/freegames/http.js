// fetch com tempo limite, para uma API lenta não travar o bot.
async function buscarJson(url, { timeoutMs = 15000 } = {}) {
  const resposta = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'User-Agent': 'EpicDiscordBot (+https://github.com/lucasrennok/EpicDiscordBot)' },
  });
  if (!resposta.ok && resposta.status !== 201) {
    throw new Error(`HTTP ${resposta.status} em ${new URL(url).host}`);
  }
  return resposta.json();
}

module.exports = { buscarJson };
