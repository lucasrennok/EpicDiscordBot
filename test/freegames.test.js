const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizarEpic } = require('../src/freegames/epic');
const { normalizarGamerPower, urlGamerPower } = require('../src/freegames/gamerpower');
const { separarNovos } = require('../src/freegames/notifier');
const { embedDoJogo } = require('../src/freegames/embeds');

const AGORA = new Date('2026-12-15T12:00:00Z');

test('Epic: separa grátis agora e em breve, ignora descontos e jogos misteriosos', () => {
  const jogos = normalizarEpic(require('./fixtures/epic.json'), AGORA);
  assert.deepEqual(
    jogos.map((j) => [j.titulo, j.status]),
    [
      ['Jogo Grátis Agora', 'agora'],
      ['Próximo Jogo', 'em_breve'],
    ],
  );
  assert.equal(jogos[0].url, 'https://store.epicgames.com/pt-BR/p/jogo-gratis-agora');
  assert.equal(jogos[1].url, 'https://store.epicgames.com/pt-BR/p/proximo-jogo');
  assert.equal(jogos[0].valor, 'R$ 59,99');
});

test('Epic: oferta que já acabou não aparece', () => {
  assert.equal(normalizarEpic(require('./fixtures/epic.json'), new Date('2027-01-01T00:00:00Z')).length, 0);
});

test('Epic: resposta inesperada não quebra', () => {
  assert.deepEqual(normalizarEpic(null), []);
  assert.deepEqual(normalizarEpic({ data: {} }), []);
});

test('GamerPower: monta a URL com várias plataformas', () => {
  assert.equal(urlGamerPower(['steam', 'gog']), 'https://www.gamerpower.com/api/filter?platform=steam+gog&type=game');
  assert.equal(urlGamerPower(['desconhecida']), null);
});

test('GamerPower: normaliza, tira "Giveaway" do nome, ignora expirados e os só da Epic', () => {
  const jogos = normalizarGamerPower(require('./fixtures/gamerpower.json'), ['steam', 'gog'], AGORA);
  assert.deepEqual(
    jogos.map((j) => [j.titulo, j.fonte]),
    [
      ['Jogo Steam', 'steam'],
      ['Jogo GOG', 'gog'],
    ],
  );
  assert.equal(jogos[0].valor, '$19.99');
  assert.equal(jogos[1].valor, null);
  assert.equal(jogos[1].url, 'https://www.gamerpower.com/jogo-gog');
  assert.ok(jogos.every((j) => j.creditoGamerPower));
});

test('GamerPower: sem sorteios a API devolve um objeto, e isso vira lista vazia', () => {
  assert.deepEqual(normalizarGamerPower({ status: 0, status_message: 'No active giveaways' }, ['steam']), []);
});

test('Avisos: a primeira verificação só memoriza; depois cada jogo é avisado uma vez', () => {
  const estado = { iniciado: false, vistos: {} };
  const jogo = (id, status = 'agora') => ({ id, status });

  assert.deepEqual(separarNovos(estado, [jogo('a'), jogo('b')], AGORA), []);
  assert.deepEqual(
    separarNovos(estado, [jogo('a'), jogo('b'), jogo('c'), jogo('d', 'em_breve')], AGORA).map((j) => j.id),
    ['c'],
  );
  assert.deepEqual(separarNovos(estado, [jogo('c')], AGORA), []);
  // quando o "em breve" fica grátis, aí sim é avisado
  assert.deepEqual(
    separarNovos(estado, [jogo('d')], AGORA).map((j) => j.id),
    ['d'],
  );
});

test('Avisos: esquece jogos muito antigos', () => {
  const estado = { iniciado: true, vistos: { velho: '2026-01-01T00:00:00Z', novo: '2026-12-01T00:00:00Z' } };
  separarNovos(estado, [], AGORA);
  assert.deepEqual(Object.keys(estado.vistos), ['novo']);
});

test('Embed do jogo tem link, preço e crédito do GamerPower', () => {
  const [jogo] = normalizarGamerPower(require('./fixtures/gamerpower.json'), ['steam'], AGORA);
  const json = embedDoJogo(jogo).toJSON();
  assert.equal(json.url, 'https://www.gamerpower.com/open/jogo-steam');
  assert.equal(json.footer.text, 'Dados: GamerPower.com');
  assert.equal(json.author.url, 'https://www.gamerpower.com');
  assert.equal(json.fields[1].value, '$19.99');
});
