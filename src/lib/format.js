// Funções pequenas de formatação usadas em várias respostas.

function duracao(segundos) {
  if (!Number.isFinite(segundos) || segundos <= 0) return 'ao vivo';
  const total = Math.round(segundos);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

function data(valor) {
  const d = valor instanceof Date ? valor : new Date(valor);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function cortar(texto, limite) {
  if (!texto) return '';
  return texto.length > limite ? `${texto.slice(0, limite - 1)}…` : texto;
}

function tempoLigado(ms) {
  const s = Math.floor(ms / 1000);
  const dias = Math.floor(s / 86400);
  const horas = Math.floor((s % 86400) / 3600);
  const minutos = Math.floor((s % 3600) / 60);
  return [dias && `${dias}d`, horas && `${horas}h`, `${minutos}min`].filter(Boolean).join(' ');
}

module.exports = { duracao, data, cortar, tempoLigado };
