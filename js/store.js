// Lógica de dominio: configuración, plan del día, progreso, hábitos y recuperación.
import * as db from './db.js';
import { buildPlan, SEED_ROUTINES, SEED_HABITS, DEFAULT_REMINDERS, MEAL_SLOTS, RUN_PLAN, RUN_SESSIONS_PER_WEEK, PLAN_VERSION, migrateHabits, runSessionLabel, runPhase, runPhaseLabel } from './seed.js';
import { energyReference, proteinReference } from './foods.js';
import { today, weekday, addDays, mondayOf, weekDates, uid, avg, dateRange } from './util.js';

// ---------------------------------------------------------------------------
// Settings (localStorage: configuraciones simples)
// ---------------------------------------------------------------------------
const SKEY = 'p5k:settings';
const DEFAULT_SETTINGS = {
  onboarded: false,
  profile: { name: '', age: null, heightCm: null, startWeight: null, startDate: null },
  goals: { sleepMinH: 8, sleepMaxH: 10, water: 8 },
  theme: 'auto',
  examUntil: null,
  deloadUntil: null,
  run: { week: 1, attempt: 1, perWeek: 3 },
  reminders: DEFAULT_REMINDERS,
  lastBackup: null,
  demo: false,
  voice: true,
  sound: true,
  nutrition: { show: true, activity: 'active', customKcal: null },
  preseason: { configured: false, days: [], start: '', end: '', tbd: true, place: '' },
  seenV2: false,
  seenV3: false,
  internship: { start: '2027-01-15' },
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function merge(base, over) {
  const out = structuredClone(base);
  if (!isObj(over)) return out;
  for (const [k, v] of Object.entries(over)) out[k] = isObj(v) && isObj(out[k]) ? merge(out[k], v) : v;
  return out;
}

let _settings = null;
export function settings() {
  if (_settings) return _settings;
  try { _settings = merge(DEFAULT_SETTINGS, JSON.parse(localStorage.getItem(SKEY) || '{}')); }
  catch { _settings = structuredClone(DEFAULT_SETTINGS); }
  return _settings;
}
export function saveSettings(s) { _settings = s; localStorage.setItem(SKEY, JSON.stringify(s)); }
export function updateSettings(fn) { const s = structuredClone(settings()); fn(s); saveSettings(s); return s; }
export function replaceSettings(obj) { saveSettings(merge(DEFAULT_SETTINGS, obj)); }
export const sleepGoalMin = () => settings().goals.sleepMinH * 60;

// ---------------------------------------------------------------------------
// Config (IndexedDB): plan, rutinas, hábitos, log de cambios
// ---------------------------------------------------------------------------
const CONFIG_DEFAULTS = {
  plan: buildPlan,
  routines: () => structuredClone(SEED_ROUTINES),
  habits: () => structuredClone(SEED_HABITS),
  changes: () => [],
  meta: () => ({ planVersion: 1 }),
  myfoods: () => [],
  planArchive: () => null,
  planHistory: () => [], // planes anteriores: [{ until: 'AAAA-MM-DD', plan }] para leer bien los días pasados
};
const cache = {};
export async function getConfig(key) {
  if (cache[key]) return cache[key];
  const rec = await db.get('config', key);
  let v = rec ? rec.value : CONFIG_DEFAULTS[key]();
  let dirty = !rec;
  if (key === 'routines') dirty = mergeBuiltinRoutines(v) || dirty;
  if (dirty) await db.put('config', { key, value: v });
  cache[key] = v;
  return v;
}

/** Suma las rutinas nuevas de la app sin tocar las que el usuario ya ajustó. */
function mergeBuiltinRoutines(r) {
  let changed = false;
  for (const [id, seed] of Object.entries(SEED_ROUTINES)) {
    if (!r[id]) { r[id] = structuredClone(seed); changed = true; continue; }
    for (const k of ['tag', 'builtin', 'note']) if (r[id][k] == null && seed[k] != null) { r[id][k] = seed[k]; changed = true; }
  }
  return changed;
}
export async function setConfig(key, value) { cache[key] = value; await db.put('config', { key, value }); }
export async function resetConfig(key) { const v = CONFIG_DEFAULTS[key](); await setConfig(key, v); return v; }
export function clearCache() { for (const k of Object.keys(cache)) delete cache[k]; }

export async function logChange(title, detail = '') {
  const changes = await getConfig('changes');
  changes.unshift({ id: uid(), date: today(), at: Date.now(), title, detail });
  await setConfig('changes', changes.slice(0, 100));
}

// ---------------------------------------------------------------------------
// Día
// ---------------------------------------------------------------------------
export const emptyDay = (date) => ({ date, statuses: {}, water: 0, habits: {}, note: '' });
export async function getDay(date) { return (await db.get('days', date)) || emptyDay(date); }
export async function saveDay(day) { day.updatedAt = Date.now(); delete day.demo; return db.put('days', day); }
export async function updateDay(date, fn) { const d = await getDay(date); fn(d); await saveDay(d); return d; }

export const isExamMode = (date = today()) => { const u = settings().examUntil; return !!u && date <= u; };
export const isDeload = (date = today()) => { const u = settings().deloadUntil; return !!u && date <= u; };

/** Bloques del día con los modos (exámenes / semana liviana) aplicados. */
/** Plan vigente en una fecha: el actual o, para días anteriores a un cambio de rutina, el que regía entonces. */
export async function planOn(date) {
  const hist = await getConfig('planHistory');
  const old = (hist || []).slice().sort((a, b) => a.until.localeCompare(b.until)).find((h) => date < h.until);
  return old?.plan || getConfig('plan');
}
async function pushPlanHistory(plan) {
  let h = (await getConfig('planHistory')) || [];
  if (!h.length) { const a = await getConfig('planArchive'); if (a?.plan && a.date && a.date < today()) h = [{ until: a.date, plan: a.plan }]; }
  if (!h.some((x) => x.until === today())) h.push({ until: today(), plan });
  await setConfig('planHistory', h.slice(-8));
}

export async function dayBlocks(date) {
  const plan = await planOn(date);
  const day = plan[weekday(date)] || { blocks: [] };
  const exam = isExamMode(date), deload = isDeload(date);
  const blocks = day.blocks.map((b) => {
    const x = { ...b };
    if (exam) {
      if (['run', 'walk', 'venture'].includes(x.kind) && x.track) { x.optional = true; x.modeNote = 'Opcional: modo exámenes'; }
      if (['study', 'review', 'exams'].includes(x.kind)) { x.priority = true; }
    }
    if (deload) {
      if (['run', 'walk'].includes(x.kind) && x.optional) { x.hiddenByMode = true; }
      if (x.kind === 'calisthenics') x.modeNote = 'Semana liviana: una serie menos';
      if (['bjj', 'football', 'basketball'].includes(x.kind)) x.modeNote = 'Semana liviana: intensidad moderada';
    }
    return x;
  }).filter((b) => !b.hiddenByMode);
  blocks.sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  return { theme: day.theme, blocks };
}

export async function mealsOn(date) { return db.range('meals', date, date, 'date'); }
export async function workoutsOn(date) { return db.range('workouts', date, date, 'date'); }
export async function recoveryOn(date) { return db.get('recovery', date); }

const DONE = (s) => s === 'done' || s === 'modified';

/** Progreso del día (0–100) a partir de bloques, comidas y sueño. */
export async function dayProgress(date, pre = {}) {
  const { blocks } = pre.blocks ? { blocks: pre.blocks } : await dayBlocks(date);
  const day = pre.day || await getDay(date);
  const meals = pre.meals || await mealsOn(date);
  const rec = pre.rec !== undefined ? pre.rec : await recoveryOn(date);
  let num = 0, den = 0;
  const tracked = blocks.filter((b) => b.track);
  for (const b of tracked) {
    const v = DONE(day.statuses[b.id]?.s) ? 1 : 0;
    if (b.optional) { if (v) { num += 1; den += 1; } }
    else { den += 1; num += v; }
  }
  const mealsDone = meals.filter((m) => m.done).length;
  den += 1; num += Math.min(mealsDone / MEAL_SLOTS.length, 1);
  const sleepMin = rec?.sleepMin ?? null;
  den += 1; if (sleepMin != null) num += Math.min(sleepMin / sleepGoalMin(), 1);
  const pct = den ? Math.round((num / den) * 100) : 0;
  return { pct, blocks, tracked, day, meals, mealsDone, rec, sleepMin };
}

export async function setBlockStatus(date, block, s, note = '') {
  return updateDay(date, (d) => {
    if (!s) delete d.statuses[block.id];
    else d.statuses[block.id] = { s, note, kind: block.kind, title: block.title, at: Date.now() };
  });
}

/** Marca como hecho el primer bloque del día que coincida con el tipo (al guardar un entrenamiento). */
export async function autoCompleteKind(date, kind, routine) {
  const { blocks } = await dayBlocks(date);
  const b = blocks.find((x) => x.kind === kind && x.track && (!routine || !x.routine || x.routine === routine));
  if (!b) return null;
  const day = await getDay(date);
  if (DONE(day.statuses[b.id]?.s)) return null;
  await setBlockStatus(date, b, 'done');
  return b;
}

// ---------------------------------------------------------------------------
// Hábitos
// ---------------------------------------------------------------------------
/** Contexto por fecha para evaluar hábitos enlazados. */
export async function habitContext(from, to) {
  const [days, recs, works] = await Promise.all([
    db.range('days', from, to), db.range('recovery', from, to), db.range('workouts', from, to, 'date'),
  ]);
  const ctx = {};
  for (const d of dateRange(from, to)) ctx[d] = { day: emptyDay(d), kinds: new Set(), sleepMin: null };
  for (const d of days) if (ctx[d.date]) {
    ctx[d.date].day = d;
    for (const st of Object.values(d.statuses || {})) if (DONE(st.s) && st.kind) ctx[d.date].kinds.add(st.kind);
  }
  for (const r of recs) if (ctx[r.date]) ctx[r.date].sleepMin = r.sleepMin ?? null;
  for (const w of works) if (ctx[w.date]) {
    const k = { calisthenics: 'calisthenics', run: 'run', bjj: 'bjj', walk: 'walk', mobility: 'mobility', preseason: 'football', football: 'football', basketball: 'basketball' }[w.type];
    if (k && w.attended !== false) ctx[w.date].kinds.add(k);
  }
  return ctx;
}

export function habitDoneOn(h, c) {
  if (!c) return false;
  if (c.day.habits?.[h.id]) return true;
  if (!h.link) return false;
  if (h.link === 'sleep') return c.sleepMin != null && c.sleepMin >= sleepGoalMin();
  if (h.link === 'run') return c.kinds.has('run');
  return c.kinds.has(h.link);
}
export const habitLinkedOn = (h, c) => !!h.link && !c?.day.habits?.[h.id] && habitDoneOn(h, c);

export function habitDueOn(h, date) {
  if (!h.active) return false;
  if (h.freq === 'daily') return true;
  if (h.freq === 'days') return h.days.includes(weekday(date));
  return true; // 'times': flexible en la semana
}

export function weekDoneCount(h, date, ctx) {
  return weekDates(date).filter((d) => d <= date && habitDoneOn(h, ctx[d])).length;
}

/** Racha: días debidos consecutivos cumplidos (o semanas cumplidas en hábitos 'times'). */
export function habitStreak(h, ctx, upTo = today()) {
  if (h.freq === 'times') {
    let n = 0, wk = mondayOf(upTo);
    const thisWeek = weekDates(upTo).filter((d) => d <= upTo && habitDoneOn(h, ctx[d])).length;
    if (thisWeek >= h.times) n++;
    wk = addDays(wk, -7);
    for (let i = 0; i < 20; i++) {
      const dates = weekDates(wk);
      if (!ctx[dates[0]]) break;
      if (dates.filter((d) => habitDoneOn(h, ctx[d])).length >= h.times) n++; else break;
      wk = addDays(wk, -7);
    }
    return { n, unit: n === 1 ? 'sem' : 'sem' };
  }
  let n = 0, d = upTo;
  if (habitDueOn(h, d) && !habitDoneOn(h, ctx[d])) d = addDays(d, -1);
  for (let i = 0; i < 365 && ctx[d]; i++) {
    if (habitDueOn(h, d)) { if (habitDoneOn(h, ctx[d])) n++; else break; }
    d = addDays(d, -1);
  }
  return { n, unit: 'd' };
}

export async function toggleHabit(date, h) {
  return updateDay(date, (d) => { d.habits = d.habits || {}; if (d.habits[h.id]) delete d.habits[h.id]; else d.habits[h.id] = true; });
}

/** % de cumplimiento de hábitos en un rango. */
export function habitCompliance(habits, ctx, dates) {
  let due = 0, done = 0;
  const byCat = {};
  for (const h of habits.filter((x) => x.active)) {
    let hd = 0, hn = 0;
    if (h.freq === 'times') {
      hd = h.times;
      hn = Math.min(dates.filter((d) => habitDoneOn(h, ctx[d])).length, h.times);
    } else {
      for (const d of dates) if (habitDueOn(h, d)) { hd++; if (habitDoneOn(h, ctx[d])) hn++; }
    }
    due += hd; done += hn;
    byCat[h.cat] = byCat[h.cat] || { due: 0, done: 0 };
    byCat[h.cat].due += hd; byCat[h.cat].done += hn;
  }
  return { pct: due ? Math.round((done / due) * 100) : null, due, done, byCat };
}

// ---------------------------------------------------------------------------
// Recuperación
// ---------------------------------------------------------------------------
export async function saveRecovery(date, patch, source = 'manual') {
  const cur = (await db.get('recovery', date)) || { date, sources: {} };
  cur.sources = cur.sources || {};
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined || v === '') continue;
    cur[k] = v; cur.sources[k] = source;
  }
  cur.updatedAt = Date.now();
  delete cur.demo;
  return db.put('recovery', cur);
}

/** Estado de recuperación orientativo (no es un diagnóstico). */
export function recoveryState(rec) {
  if (!rec || (rec.sleepMin == null && rec.fatigue == null && rec.energy == null)) {
    return { level: 'na', label: 'Sin datos', text: 'Registrá tu sueño y cómo te sentís para estimarla.' };
  }
  const goal = sleepGoalMin();
  let score = 0, n = 0;
  if (rec.sleepMin != null) { score += Math.min(rec.sleepMin / goal, 1.1) * 100; n++; }
  if (rec.fatigue != null) { score += (5 - rec.fatigue) / 4 * 100; n++; }
  if (rec.energy != null) { score += (rec.energy - 1) / 4 * 100; n++; }
  if (rec.soreness != null) { score += (5 - rec.soreness) / 4 * 100; n++; }
  const s = score / n;
  if (s >= 75) return { level: 'ok', label: 'Buena', text: 'Buen punto de partida para entrenar con normalidad.' };
  if (s >= 55) return { level: 'warn', label: 'Moderada', text: 'Entrená, pero escuchá al cuerpo y no fuerces de más.' };
  return { level: 'bad', label: 'Baja', text: 'Priorizá descanso, hidratación y una sesión suave.' };
}

// ---------------------------------------------------------------------------
// Running: progresión hacia 5 km
// ---------------------------------------------------------------------------
export async function runPlanStatus() {
  const s = settings();
  const week = Math.min(Math.max(s.run.week, 1), RUN_PLAN.length);
  const works = (await db.all('workouts')).filter((w) => w.type === 'run' && w.planWeek === week && (w.planAttempt || 1) === (s.run.attempt || 1));
  const total = s.run.perWeek || RUN_SESSIONS_PER_WEEK;
  const session = Math.min(works.length, total - 1);
  return { week, attempt: s.run.attempt || 1, plan: RUN_PLAN[week - 1], done: works.length, total, sessions: works, finished: works.length >= total, last: week === RUN_PLAN.length,
    session, sessionLabel: runSessionLabel(week, session), phase: runPhase(week), phaseLabel: runPhaseLabel(week) };
}
export function advanceRunWeek(repeat = false) {
  updateSettings((s) => {
    if (repeat) s.run.attempt = (s.run.attempt || 1) + 1;
    else { s.run.week = Math.min(s.run.week + 1, RUN_PLAN.length); s.run.attempt = 1; }
  });
}

// ---------------------------------------------------------------------------
// Peso: promedios semanales y lectura de tendencia (nunca juzga ni diagnostica)
// ---------------------------------------------------------------------------
export function weeklyWeights(entries) {
  const byWeek = {};
  for (const e of entries) { const m = mondayOf(e.date); (byWeek[m] = byWeek[m] || []).push(e.kg); }
  return Object.entries(byWeek).sort(([a], [b]) => a.localeCompare(b)).map(([week, arr]) => ({ week, avg: avg(arr), n: arr.length }));
}

export function weightReading(weeks) {
  if (weeks.length < 2) return { tone: 'na', text: 'Con dos semanas de registros vas a ver la comparación. Pesate en condiciones parecidas: a la mañana, antes de desayunar.' };
  const last = weeks[weeks.length - 1], prev = weeks[weeks.length - 2];
  const d = last.avg - prev.avg;
  const recent = weeks.slice(-4);
  const dirs = recent.slice(1).map((w, i) => Math.sign(Math.round((w.avg - recent[i].avg) * 10)));
  const consistent = recent.length >= 3 && dirs.every((x) => x !== 0 && x === dirs[0]);
  if (Math.abs(d) < 0.8 && !consistent) return { tone: 'ok', d, text: 'Variación dentro de lo normal. El peso cambia día a día por agua, comida, horario y entrenamiento.' };
  if (consistent) return { tone: 'info', d, text: `Tendencia ${dirs[0] > 0 ? 'en subida' : 'en bajada'} durante ${recent.length} semanas. Miralo junto con tu energía, sueño y rendimiento, no por separado.` };
  return { tone: 'info', d, text: 'Cambio más marcado que la semana anterior, pero una sola semana no es una tendencia. Mirá cómo sigue.' };
}

export const MEAL_SLOT_IDS = MEAL_SLOTS.map((m) => m.id);

// ---------------------------------------------------------------------------
// Rutina nueva de la app (se aplica solo con aprobación)
// ---------------------------------------------------------------------------
export async function planVersion() { return (await getConfig('meta')).planVersion || 1; }

export async function previewPlan() {
  const habits = await getConfig('habits');
  return { plan: buildPlan(), habitChanges: migrateHabits(habits).changes };
}

export async function applyPlan() {
  const old = await getConfig('plan');
  await pushPlanHistory(old);
  await setConfig('planArchive', { date: today(), plan: old, version: await planVersion() });
  await setConfig('plan', buildPlan());
  const { habits } = migrateHabits(await getConfig('habits'));
  await setConfig('habits', habits);
  updateSettings((s) => {
    s.reminders.groups.school.on = false; s.reminders.groups.work.on = false;
    s.run.perWeek = 2; s.preseason.configured = false; s.seenV2 = true; s.seenV3 = true;
  });
  await setConfig('meta', { ...(await getConfig('meta')), planVersion: PLAN_VERSION, appliedAt: Date.now() });
  await logChange('Rutina v3 aplicada', 'Fútbol mar–vie 8–10, básquet lun-mié-vie 15:30–18, BJJ mié-jue-vie 10:30, running lunes y sábado');
}
export const previewPlanV2 = previewPlan;
export const applyPlanV2 = applyPlan;

export async function restoreArchivedPlan() {
  const a = await getConfig('planArchive');
  if (!a?.plan) return false;
  await pushPlanHistory(await getConfig('plan'));
  await setConfig('plan', a.plan);
  await setConfig('meta', { ...(await getConfig('meta')), planVersion: a.version || 1 });
  await logChange('Volviste a la rutina anterior');
  return true;
}

// ---------------------------------------------------------------------------
// Pretemporada: días y horario configurables (o "hora a confirmar")
// ---------------------------------------------------------------------------
export function addPreseasonBlocks(plan, ps) {
  for (const wd of Object.keys(plan)) plan[wd].blocks = plan[wd].blocks.filter((b) => b.kind !== 'preseason');
  for (const wd of ps.days) {
    const day = plan[wd] || (plan[wd] = { theme: '', blocks: [] });
    day.blocks.push({ id: `pre-${wd}`, start: ps.tbd ? '' : ps.start, end: ps.tbd ? '' : ps.end, title: 'Pretemporada · fútbol', cat: 'deporte', kind: 'preseason', track: true, optional: false, tbd: !!ps.tbd });
    day.blocks.sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  }
  return plan;
}

export async function savePreseason(ps) {
  updateSettings((s) => { s.preseason = { ...s.preseason, ...ps, configured: true }; });
  const plan = await getConfig('plan');
  addPreseasonBlocks(plan, settings().preseason);
  await setConfig('plan', plan);
  const habits = await getConfig('habits');
  const h = habits.find((x) => x.link === 'preseason');
  if (h) { h.active = ps.days.length > 0; h.freq = 'days'; h.days = [...ps.days]; }
  await setConfig('habits', habits);
}

// ---------------------------------------------------------------------------
// v2: calorías y proteína
// ---------------------------------------------------------------------------
export async function foodsOn(date) { return db.range('foodlog', date, date, 'date'); }
export const foodTotals = (items) => items.reduce((t, f) => ({ kcal: t.kcal + (f.kcal || 0) * (f.qty || 1), prot: t.prot + (f.prot || 0) * (f.qty || 1) }), { kcal: 0, prot: 0 });

export async function currentWeight() {
  const ws = (await db.all('weights')).sort((a, b) => b.date.localeCompare(a.date));
  return ws[0]?.kg ?? settings().profile.startWeight ?? null;
}

export async function nutritionTargets() {
  const s = settings();
  const kg = await currentWeight();
  const p = s.profile;
  const ref = s.nutrition.customKcal || energyReference({ age: p.age, heightCm: p.heightCm, kg, activity: s.nutrition.activity });
  return { kcal: ref, custom: !!s.nutrition.customKcal, protein: proteinReference(kg), kg };
}

export async function addFood(date, slot, food, qty = 1) {
  const rec = { id: uid(), date, slot, foodId: food.id || null, name: food.name, portion: food.portion || '', kcal: Math.round(food.kcal || 0), prot: Math.round((food.prot || 0) * 10) / 10, est: !!food.est, qty, at: Date.now() };
  await db.put('foodlog', rec);
  // La comida de esa franja queda marcada como realizada
  const meals = await db.range('meals', date, date, 'date');
  const m = meals.find((x) => x.slot === slot);
  if (!m) await db.put('meals', { id: uid(), date, slot, foods: '', qty: '', time: new Date().toTimeString().slice(0, 5), done: true, at: Date.now() });
  else if (!m.done) { m.done = true; delete m.demo; await db.put('meals', m); }
  return rec;
}

/** Alimentos más usados en los últimos 21 días (para registrar en 1 toque). */
export async function recentFoods(limit = 10) {
  const from = addDays(today(), -21);
  const items = await db.range('foodlog', from, today(), 'date');
  const map = new Map();
  for (const f of items) {
    const k = f.foodId || f.name;
    const e = map.get(k) || { n: 0, last: 0, food: { id: f.foodId, name: f.name, portion: f.portion, kcal: f.kcal, prot: f.prot, est: f.est } };
    e.n++; e.last = Math.max(e.last, f.at); map.set(k, e);
  }
  return [...map.values()].sort((a, b) => b.n - a.n || b.last - a.last).slice(0, limit).map((e) => e.food);
}

// ---------------------------------------------------------------------------
// v3: deporte planificado del día, agua según el entrenamiento
// ---------------------------------------------------------------------------
export const SPORT_KINDS = ['football', 'basketball', 'bjj', 'run', 'calisthenics', 'preseason'];
export async function plannedSport(date) {
  const { blocks } = await dayBlocks(date);
  const list = blocks.filter((b) => SPORT_KINDS.includes(b.kind) && b.start && b.end && !b.optional);
  const dur = (b) => toMinLocal(b.end) - toMinLocal(b.start);
  const minutes = list.reduce((a, b) => a + dur(b), 0);
  const team = list.filter((b) => ['football', 'basketball', 'bjj', 'preseason'].includes(b.kind));
  const names = [...new Set(team.map((b) => ({ football: 'fútbol', basketball: 'básquet', bjj: 'BJJ', preseason: 'fútbol' })[b.kind]))];
  const teamNames = names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}` : names[0] || '';
  return { list, minutes, teamMin: team.reduce((a, b) => a + dur(b), 0), teamNames };
}
const toMinLocal = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };

/** Meta de agua: base + 1 vaso por cada 45 min de deporte planificado (calor de verano). */
export async function waterTarget(date) {
  const base = settings().goals.water;
  const { minutes } = await plannedSport(date);
  const extra = Math.round(minutes / 45);
  return { base, extra, total: base + extra, minutes };
}
