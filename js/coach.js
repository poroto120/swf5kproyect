// Ajustes según tu historial: lee sueño, running y calistenia registrados y propone
// cambios concretos. Nada se aplica sin aprobación.
import * as db from './db.js';
import { settings, updateSettings, getConfig, setConfig, logChange, runPlanStatus } from './store.js';
import { EXERCISES, RUN_PLAN, RUN_PHASE1_WEEKS } from './seed.js';
import { today, addDays, avg, fmtHM, fromMin, uid } from './util.js';

const bedMin = (b) => { const [h, m] = b.split(':').map(Number); const v = h * 60 + m; return v < 12 * 60 ? v + 1440 : v; };

export async function analyzeHistory() {
  const from = addDays(today(), -21);
  const [recs, works, routines] = await Promise.all([db.range('recovery', from, today()), db.all('workouts'), getConfig('routines')]);
  const facts = [], proposals = [];

  // ---- Sueño
  const sleeps = recs.map((r) => r.sleepMin).filter((v) => v != null);
  const beds = recs.map((r) => r.bed).filter(Boolean).map(bedMin);
  if (sleeps.length >= 5) {
    const a = avg(sleeps), b = beds.length ? avg(beds) : null;
    const goal = settings().goals.sleepMinH * 60;
    const ok = sleeps.filter((v) => v >= goal).length;
    facts.push({ icon: 'moon', title: `Dormís ${fmtHM(a)} de promedio`, text: `${ok} de ${sleeps.length} noches llegaste a ${settings().goals.sleepMinH} h${b ? `; te acostás a las ${fromMin(Math.round(b))} de promedio` : ''}. ${a < goal ? ' Con fútbol a las 8 te despertás 06:45: para llegar a 8 h, a la cama 22:30 como tarde. Dormir es la mitad de tu recuperación con tres deportes.' : ' Mantenelo: con tres deportes, el sueño es tu mejor recuperación.'}` });
  }

  // ---- Running: ¿el plan 5K va detrás de lo que ya corrés?
  const runs = works.filter((w) => w.type === 'run' && w.date >= addDays(today(), -28) && w.timeSec && w.distanceKm);
  if (runs.length) {
    const best = runs.reduce((m, w) => (w.distanceKm > (m?.distanceKm || 0) ? w : m), null);
    const steady = runs.filter((w) => w.paceSec && w.paceSec / 60 <= 7.5).map((w) => w.timeSec / 60);
    const cont = steady.length ? Math.max(...steady) : 0;
    const st = await runPlanStatus();
    const five = works.filter((w) => w.type === 'run' && w.timeSec && w.distanceKm >= 4.9 && w.distanceKm <= 5.6).map((w) => ({ sec: Math.round(w.timeSec * 5 / w.distanceKm), date: w.date })).sort((a, b) => a.sec - b.sec)[0];
    const done5k = !!five || (cont >= 30 && best.distanceKm >= 4.5);
    const target = done5k ? RUN_PHASE1_WEEKS + 1 : cont >= 25 ? 8 : cont >= 15 ? 6 : cont >= 8 ? 4 : null;
    const mmss = (x) => `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}`;
    facts.push(five
      ? { icon: 'run', title: `Ya corriste 5 km: ${mmss(five.sec)}`, text: `A ${mmss(five.sec / 5)} por km${cont ? ` y aguantás ${Math.round(cont)} min seguidos` : ''}. El objetivo de la fase 1 está cumplido: ahora toca bajar ese tiempo.` }
      : { icon: 'run', title: `Corriste hasta ${String(best.distanceKm).replace('.', ',')} km`, text: cont ? `Tu salida más sostenida: ${Math.round(cont)} min a ritmo de trote.` : 'Todavía con mucha caminata: el plan progresivo es lo ideal.' });
    if (target && target > st.week) {
      proposals.push(target > RUN_PHASE1_WEEKS
        ? { id: uid(), type: 'run-week', week: target, title: 'Running: empezar la fase 2 · 5K más rápido', detail: `Estás en la semana ${st.week}, pero ya corrés 5 km. Semana ${target}: lunes ${RUN_PLAN[target - 1].sessions[0].label.toLowerCase()}; sábado ${RUN_PLAN[target - 1].sessions[1].label.toLowerCase()}.`, on: true }
        : { id: uid(), type: 'run-week', week: target, title: `Plan 5K: pasar a la semana ${target}`, detail: `Estás en la semana ${st.week}, pero ya trotás ${Math.round(cont)} min seguidos. Semana ${target}: ${RUN_PLAN[target - 1].label}.`, on: true });
    }
  }

  // ---- Calistenia: ejercicios dominados en las últimas 2 sesiones de cada rutina
  const calis = works.filter((w) => w.type === 'calisthenics').sort((a, b) => (b.date + b.at).localeCompare(a.date + a.at));
  const rpes = calis.slice(0, 4).map((w) => w.rpe).filter(Boolean);
  const easy = rpes.length && avg(rpes) <= 5;
  if (calis.length) facts.push({ icon: 'dumbbell', title: `Calistenia a esfuerzo ${rpes.length ? Math.round(avg(rpes)) : '—'}/10`, text: easy ? 'Te está quedando fácil: es momento de progresar.' : 'Buen nivel de exigencia: seguí así.' });
  const SWAP = { 'glute-bridge': ['single-bridge', { sets: 3, min: 10, max: 10 }], 'calf-raise': ['single-calf', { sets: 2, min: 12, max: 12 }], 'incline-pushup': ['decline-pushup', { sets: 3, min: 8, max: 10 }] };
  for (const r of ['A', 'B']) {
    const rt = routines[r]; if (!rt) continue;
    const sess = calis.filter((w) => w.routine === r).slice(0, 2);
    if (!sess.length) continue;
    for (const it of rt.items) {
      const sets = sess.map((w) => (w.sets || []).filter((s) => s.ex === it.ex));
      if (sets.some((x) => !x.length)) continue;
      const vals = sets.flat().map((s) => s.reps || s.secs || 0);
      const topOK = it.secs ? vals.every((v) => v >= it.secs) : vals.every((v) => v >= it.max);
      const nearOK = !it.secs && vals.every((v) => v >= it.min + 1);
      const maxDone = Math.max(...vals);
      if (!(topOK || (easy && nearOK && SWAP[it.ex]))) continue;
      const ex = EXERCISES[it.ex];
      if (SWAP[it.ex] && (topOK || nearOK) && easy) {
        const [to, cfg] = SWAP[it.ex];
        proposals.push({ id: uid(), type: 'swap', routine: r, ex: it.ex, to, cfg, title: `${rt.name}: ${ex.name} → ${EXERCISES[to].name}`, detail: `Hiciste ${vals.join(', ')}. Pasar a ${EXERCISES[to].name} ${cfg.sets} × ${cfg.min === cfg.max ? cfg.max : `${cfg.min}–${cfg.max}`}${EXERCISES[to].perSide ? ' por lado' : ''}.`, on: true });
      } else if (it.secs) {
        const next = { secs: it.secs + 10 };
        proposals.push({ id: uid(), type: 'progress', routine: r, ex: it.ex, next, title: `${rt.name}: ${ex.name} ${it.secs} s → ${next.secs} s`, detail: 'Completaste todas las series al tope.', on: true });
      } else {
        const beyond = maxDone > it.max;
        const next = beyond ? { sets: Math.max(it.sets, 3), min: it.max, max: Math.max(maxDone + 2, it.max + 2) } : { min: it.max, max: it.max + 3 };
        const fmt = (o) => `${o.sets || it.sets} × ${o.min === o.max ? o.max : `${o.min}–${o.max}`}`;
        proposals.push({ id: uid(), type: 'progress', routine: r, ex: it.ex, next, title: `${rt.name}: ${ex.name} ${fmt(it)} → ${fmt({ ...it, ...next })}`, detail: beyond ? `Hiciste ${maxDone} por serie, más que el objetivo.` : 'Completaste todas las series al tope dos sesiones seguidas.', on: true });
      }
    }
  }

  // ---- Deportes de equipo y BJJ (últimas 3 semanas)
  const team = works.filter((w) => ['football', 'basketball', 'bjj'].includes(w.type) && w.attended !== false && w.date >= from);
  if (team.length) {
    const c = (t) => team.filter((w) => w.type === t).length;
    const rpe = avg(team.map((w) => w.rpe).filter(Boolean));
    facts.push({ icon: 'bolt', title: `${team.length} sesiones de deporte en 3 semanas`, text: `${[['football', 'fútbol'], ['basketball', 'básquet'], ['bjj', 'BJJ']].filter(([t]) => c(t)).map(([t, n]) => `${c(t)} de ${n}`).join(', ')}${rpe ? `, esfuerzo medio ${Math.round(rpe)}/10` : ''}.` });
  }

  // ---- Comida: ¿hay registro suficiente para leer algo?
  const foods = await db.range('foodlog', from, today(), 'date').catch(() => []);
  if (foods.length) {
    const byDay = {};
    for (const f of foods) (byDay[f.date] ||= new Set()).add(f.slot);
    const full = Object.values(byDay).filter((x) => x.size >= 3).length;
    facts.push({ icon: 'food', title: `Comidas registradas ${Object.keys(byDay).length} días`, text: `${full} con 3 comidas o más. Con fútbol, BJJ y básquet el mismo día, no saltees la colación de las 10 ni la merienda antes del básquet: quedarte corto baja el rendimiento.` });
  }

  // ---- Peso y control semanal
  const weights = await db.all('weights');
  const checks = await db.count('checkins');
  if (weights.length <= 1 && !checks) facts.push({ icon: 'scale', title: 'Sin controles semanales todavía', text: 'Los domingos a las 17:00 la app te recuerda el control: peso, energía y la revisión de la semana.' });

  return { facts, proposals };
}

export async function applyCoach(p) {
  if (p.type === 'run-week') {
    updateSettings((s) => { s.run.week = p.week; s.run.attempt = 1; });
  } else {
    const routines = await getConfig('routines');
    const it = routines[p.routine]?.items.find((x) => x.ex === p.ex);
    if (!it) return;
    if (p.type === 'swap') { it.ex = p.to; delete it.secs; Object.assign(it, p.cfg); }
    if (p.type === 'progress') Object.assign(it, p.next);
    await setConfig('routines', routines);
  }
  await logChange(p.title, p.detail);
}
