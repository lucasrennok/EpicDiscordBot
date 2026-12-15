// Junta os jogos grátis de todas as fontes. Se uma fonte falhar, as outras continuam.
const { buscarEpic } = require('./epic');
const { buscarGamerPower, PLATAFORMAS } = require('./gamerpower');

const FONTES_VALIDAS = ['epic', ...Object.keys(PLATAFORMAS)];

async function buscarJogosGratis(fontes) {
  const pedidas = fontes.filter((f) => FONTES_VALIDAS.includes(f));
  const outras = pedidas.filter((f) => f !== 'epic');
  const tarefas = [];
  if (pedidas.includes('epic')) tarefas.push(['Epic Games', buscarEpic()]);
  if (outras.length) tarefas.push(['GamerPower', buscarGamerPower(outras)]);

  const jogos = [];
  const falhas = [];
  const resultados = await Promise.allSettled(tarefas.map(([, promessa]) => promessa));
  resultados.forEach((resultado, i) => {
    if (resultado.status === 'fulfilled') jogos.push(...resultado.value);
    else falhas.push(`${tarefas[i][0]}: ${resultado.reason?.message ?? resultado.reason}`);
  });
  return { jogos, falhas };
}

module.exports = { buscarJogosGratis, FONTES_VALIDAS };
