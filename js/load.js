// Carga de entrenamiento (minutos × esfuerzo percibido, método "session-RPE")
// y "readiness": qué tan preparado estás hoy. Todo es orientativo, no un diagnóstico.
import * as db from './db.js';
import { planOn, sleepGoalMin } from './store.js';
import { addDays, today, toMin, weekday, dateRange, avg } from './util.js';

const DEF_MIN = { football: 120, basketball: 150, bjj: 60, preseason: 90, calisthenics: 40, run: 35, walk: 30, mobility: 15 };
const DEF_RPE = { football: 7, basketball: 7, bjj: 7, preseason: 7, calisthenics: 5, run: 5, walk: 2, mobility: 2 };
const FEEL_TO_RPE = { 1: 9, 2: 7, 3: 5, 4: 4, 5: 3 }; // sensaciones de running: 1 muy duro … 5 muy fácil
export const LOAD_TYPES = Object.keys(DEF_MIN);
export const LOAD_LABEL = { football: 'Fútbol', basketball: 'Básquet', bjj: 'BJJ', preseason: 'Pretemporada', calisthenics: 'Calistenia', run: 'Running', walk: 'Caminata', mobility: 'Movilidad' };

export function sessionLoad(w) {
  if (!LOAD_TYPES.includes(w.type) || w.attended === false) return 0;
  const min = w.durationMin || (w.timeSec ? w.timeSec / 60 : null) || DEF_MIN[w.type];
  const rpe = w.rpe || ((w.type === 'run' || w.type === 'walk') && w.feel ? FEEL_TO_RPE[w.feel] : null) || DEF_RPE[w.type];
  return Math.round(min * rpe);
}

/** Carga por día (y por tipo) entre dos fechas, incluyendo bloques marcados sin registro detallado. */
export async function dailyLoads(from, to) {
  const [works, days] = await Promise.all([db.range('workouts', from, to, 'date'), db.range('days', from, to)]);
  const out = {};
  for (const d of dateRange(from, to)) out[d] = { total: 0, byType: {} };
  const seen = new Set();
  for (const w of works) {
    const l = sessionLoad(w);
    if (!out[w.date]) continue;
    seen.add(`${w.date}|${w.type}`);
    if (!l) continue;
    out[w.date].total += l; out[w.date].byType[w.type] = (out[w.date].byType[w.type] || 0) + l;
  }
  for (const d of days) {
    if (!out[d.date]) continue;
    for (const [bid, st] of Object.entries(d.statuses || {})) {
      if (!(st.s === 'done' || st.s === 'modified') || !LOAD_TYPES.includes(st.kind) || seen.has(`${d.date}|${st.kind}`)) continue;
      const b = (await planOn(d.date))[weekday(d.date)]?.blocks.find((x) => x.id === bid);
      const dur = b && b.start && b.end ? toMin(b.end) - toMin(b.start) : DEF_MIN[st.kind];
      const l = Math.round(Math.max(10, dur) * DEF_RPE[st.kind]);
      seen.add(`${d.date}|${st.kind}`);
      out[d.date].total += l; out[d.date].byType[st.kind] = (out[d.date].byType[st.kind] || 0) + l;
    }
  }
  return out;
}

/** Relación carga aguda (7 días) / crónica (promedio semanal de 28 días). */
export async function loadStatus(date = today()) {
  const loads = await dailyLoads(addDays(date, -27), date);
  const vals = Object.entries(loads).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v.total);
  const acute = vals.slice(-7).reduce((a, b) => a + b, 0);
  const chronicWeekly = vals.reduce((a, b) => a + b, 0) / 4;
  const daysWithData = vals.filter((v) => v > 0).length;
  const ratio = chronicWeekly > 0 ? acute / chronicWeekly : null;
  let zone = 'na', label = 'Construyendo historial', text = 'Con unas semanas de registros vas a ver si la carga sube demasiado rápido.';
  if (ratio != null && daysWithData >= 10) {
    if (ratio < 0.8) { zone = 'low'; label = 'Carga baja'; text = 'Entrenaste menos que tu promedio: buen momento para recuperar o retomar de a poco.'; }
    else if (ratio <= 1.3) { zone = 'ok'; label = 'Carga equilibrada'; text = 'Estás en tu rango habitual: seguí así.'; }
    else if (ratio <= 1.5) { zone = 'high'; label = 'Carga alta'; text = 'Subiste bastante respecto de tus semanas anteriores. Cuidá el sueño y la comida.'; }
    else { zone = 'spike'; label = 'Pico de carga'; text = 'Esta semana es mucho más exigente que lo habitual. Bajá la intensidad un par de días para no lesionarte.'; }
  }
  return { acute, chronicWeekly: Math.round(chronicWeekly), ratio, zone, label, text, loads };
}

/** Readiness 1–100 a partir de sueño, energía, fatiga, dolor y la carga de ayer. */
export function readiness(rec, { yesterday = 0, chronicDaily = 0, ratio = null } = {}) {
  if (!rec || (rec.sleepMin == null && rec.fatigue == null && rec.energy == null && rec.soreness == null)) return null;
  const parts = [];
  if (rec.sleepMin != null) parts.push([Math.min(rec.sleepMin / sleepGoalMin(), 1.05) * 100, 0.4]);
  if (rec.energy != null) parts.push([((rec.energy - 1) / 4) * 100, 0.25]);
  if (rec.fatigue != null) parts.push([((5 - rec.fatigue) / 4) * 100, 0.2]);
  if (rec.soreness != null) parts.push([((5 - rec.soreness) / 4) * 100, 0.15]);
  const w = parts.reduce((a, [, x]) => a + x, 0);
  let score = parts.reduce((a, [v, x]) => a + v * x, 0) / w;
  if (chronicDaily > 0 && yesterday > chronicDaily * 1.6) score -= 8;
  if (ratio != null && ratio > 1.5) score -= 7;
  score = Math.max(1, Math.min(100, Math.round(score)));
  const level = score >= 75 ? 'ok' : score >= 55 ? 'warn' : 'bad';
  const label = { ok: 'Listo para rendir', warn: 'Con cuidado', bad: 'Priorizá recuperar' }[level];
  const text = {
    ok: 'Buen día para entrenar con normalidad.',
    warn: 'Entrená, pero sin buscar récords: escuchá al cuerpo.',
    bad: 'Running bien suave o caminata, BJJ a intensidad media y acostate temprano.',
  }[level];
  return { score, level, label, text };
}

export async function todayReadiness(rec) {
  const st = await loadStatus(today());
  const y = st.loads[addDays(today(), -1)]?.total || 0;
  const vals = Object.values(st.loads).map((v) => v.total);
  return { r: readiness(rec, { yesterday: y, chronicDaily: avg(vals.filter((v) => v > 0)) || 0, ratio: st.ratio }), load: st };
}

// ---------------------------------------------------------------------------
// ¿Corro hoy? Consejo diario de running según el plan, la carga y el readiness.
// ---------------------------------------------------------------------------
export function runAdvice({ runBlock, sportMin, sportNames, rd, zone, runStatus }) {
  const lvl = rd?.level;
  const heavy = zone === 'spike' || zone === 'high';
  if (runBlock) {
    if (lvl === 'bad' || zone === 'spike') return { tone: 'bad', title: 'Cambiá el running por caminata', text: 'Llegás cargado: 30 minutos caminando o descanso. La sesión del plan la hacés el próximo día de running.' };
    if (lvl === 'warn' || heavy) return { tone: 'warn', title: 'Trote suave de 20 minutos', text: `Sin intervalos ni ritmo: solo soltar piernas, a ritmo de charla.${runStatus?.phase === 2 ? ' La sesión de calidad la movés al próximo día de running.' : ''}` };
    if (runStatus?.finished) return { tone: 'ok', title: 'Semana del plan completa', text: 'Si querés correr, que sea suave. Pasá de semana desde Entrenar → Running.' };
    return { tone: 'ok', title: `Toca la sesión del plan 5K${runStatus ? ` · semana ${runStatus.week}` : ''}`, text: runStatus ? `${runStatus.sessionLabel || runStatus.plan.label}. Calentá caminando 5 minutos.` : 'Calentá caminando 5 minutos.', href: '#/play-run' };
  }
  if (sportMin >= 90) return { tone: 'rest', title: 'Hoy no corras', text: `Ya tenés ${String(Math.round(sportMin / 60 * 10) / 10).replace('.', ',')} h de ${sportNames}: eso suma más kilómetros que una salida. Guardá piernas para el lunes y el sábado.` };
  if (lvl === 'ok' && !heavy && sportMin < 60) return { tone: 'ok', title: 'Opcional: trote suave de 20 minutos', text: 'Si tenés ganas. Ritmo de charla y terreno blando.' };
  return { tone: 'rest', title: 'Hoy descanso de running', text: 'Movilidad o una caminata si querés moverte.' };
}
