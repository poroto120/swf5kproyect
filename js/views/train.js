// TRAINING CENTER — fútbol, básquet, BJJ, running (plan 5K) y calistenia (rutinas, creador, biblioteca).
import * as db from '../db.js';
import { getConfig, setConfig, runPlanStatus, advanceRunWeek, settings, isDeload, dayBlocks, savePreseason, getDay, habitContext, recoveryOn, plannedSport } from '../store.js';
import { EXERCISES, RUN_PLAN, RUN_PHASE1_WEEKS, runIntervals, SEED_ROUTINES, ROUTINE_ORDER, EX_GROUPS, SPORTS } from '../seed.js';
import { loadStatus } from '../load.js';
import { figure } from '../figures.js';
import { barChart, lineChart } from '../charts.js';
import { today, esc, fmtShort, fmtClock, fmtPace, weekDates, mondayOf, addDays, fmtNum1, DAYS_S, DAYS_L, WEEK_ORDER, weekday, round1, uid } from '../util.js';
import { icon, bind, sheet, toast, topbarSm, confirmDialog, countNum } from '../ui.js';
import { bus } from '../bus.js';
import { openRunForm, openBjjForm, openMobilityForm, openPreseasonForm, openSportForm } from '../quicklog.js';
import { runAdvice, todayReadiness } from '../load.js';

export const repsText = (it) => it.secs ? `${it.secs} s` : it.min === it.max ? `${it.max}` : `${it.min}–${it.max}`;
const perSideTxt = (ex) => ex.perSide ? ' por lado' : '';
const workSecs = (it) => { const ex = EXERCISES[it.ex]; if (!ex) return 0; return (it.secs ? it.secs : (it.max || 10) * 3.2) * (ex.perSide ? 2 : 1); };
export function routineMinutes(r) {
  let s = 0;
  if (r.mode === 'circuit') {
    const rounds = r.rounds || 1;
    const per = r.items.reduce((a, it) => a + workSecs(it) + (r.rest ?? 15) + 5, 0);
    s = rounds * per + (rounds - 1) * (r.roundRest ?? 60);
  } else {
    for (const it of r.items) { const ex = EXERCISES[it.ex]; if (!ex) continue; s += it.sets * workSecs(it) + (it.sets - 1) * (it.rest ?? ex.rest) + 30; }
  }
  return Math.max(1, Math.round(s / 60));
}

export async function calisHistory() {
  return (await db.all('workouts')).filter((w) => w.type === 'calisthenics').sort((a, b) => (b.date + (b.at || 0)).localeCompare(a.date + (a.at || 0)));
}
export function exerciseStats(hist, exId) {
  let pr = 0, last = null;
  for (const w of hist) {
    const sets = (w.sets || []).filter((s) => s.ex === exId);
    if (!sets.length) continue;
    if (!last) last = { date: w.date, sets };
    for (const s of sets) pr = Math.max(pr, s.reps || s.secs || 0);
  }
  return { pr, last };
}
const setsTxt = (sets) => sets.map((s) => (s.secs ? `${s.secs}s` : s.reps)).join(' · ');

export function activeWorkout() { try { return JSON.parse(localStorage.getItem('p5k:active') || 'null'); } catch { return null; } }
const routineList = (routines) => [...ROUTINE_ORDER.filter((id) => routines[id]), ...Object.keys(routines).filter((id) => !ROUTINE_ORDER.includes(id))].map((id) => routines[id]);

// ---------------------------------------------------------------------------
export async function render(el, params) {
  const sub = params[0];
  if (sub === 'rutina') return renderRoutine(el, params[1] || 'A');
  if (sub === 'editar') return renderEditor(el, params[1] || 'nuevo');
  if (sub === 'biblioteca') return renderLibrary(el);
  if (sub === 'correr') return renderRun(el);
  if (sub === 'bjj') return renderBjj(el);
  if (sub === 'pretemporada') return renderSport(el, 'football');
  if (sub === 'deporte') return renderSport(el, params[1] || 'football');
  if (sub === 'historial') return renderHistory(el);
  return renderHub(el);
}

async function renderHub(el) {
  const date = today();
  const week = weekDates(date);
  const [routines, works, run, ld, { blocks }, dayRec, ctx] = await Promise.all([getConfig('routines'), db.all('workouts'), runPlanStatus(), loadStatus(date), dayBlocks(date), getDay(date), habitContext(week[0], week[6])]);
  // Días de la semana con esa actividad (registrada o marcada en el plan)
  const daysSet = (t) => week.filter((d) => ctx[d]?.kinds.has(t)).length;
  const calis = daysSet('calisthenics'), runs = daysSet('run'), bjj = daysSet('bjj'), fut = daysSet('football'), bas = daysSet('basketball');
  const plan = await getConfig('plan');
  const planned = (k) => Object.values(plan).filter((d) => d.blocks.some((b) => b.kind === k && b.track && !b.optional)).length;
  const [rec, sportToday] = await Promise.all([recoveryOn(date), plannedSport(date)]);
  const { r: rd } = await todayReadiness(rec);
  const runBlockToday = blocks.find((b) => b.kind === 'run' && b.track);
  const advice = runAdvice({ runBlock: runBlockToday, sportMin: sportToday.teamMin, sportNames: sportToday.teamNames, rd, zone: ld.zone, runStatus: run });
  const mini = (label, v, tot, key) => `<div class="stat mini"><div class="label">${label}</div><div class="value">${countNum(v, key)}<small>/${tot || '–'}</small></div><div class="bar"><i style="width:${tot ? Math.min(v / tot, 1) * 100 : 0}%"></i></div></div>`;
  const active = activeWorkout();
  const recent = works.slice().sort((a, b) => (b.date + (b.at || 0)).localeCompare(a.date + (a.at || 0))).slice(0, 5);
  const hist = works.filter((w) => w.type === 'calisthenics').sort((a, b) => (b.date + (b.at || 0)).localeCompare(a.date + (a.at || 0)));
  const deload = isDeload();
  const maxKm = Math.max(0, ...works.filter((w) => w.type === 'run').map((w) => w.distanceKm || 0));
  const todayTrain = blocks.filter((b) => ['run', 'walk', 'calisthenics', 'bjj', 'preseason', 'mobility'].includes(b.kind));
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));

  const actionFor = (b) => ['done', 'modified'].includes(dayRec.statuses[b.id]?.s) ? `<span class="pill ok">${icon('check')} Hecho</span>` : b.kind === 'calisthenics' ? `<a class="btn sm primary" href="#/play/${b.routine || 'A'}">${icon('play')} Empezar</a>` :
    b.kind === 'run' && b.plan5k ? `<a class="btn sm primary" href="#/play-run">${icon('play')} Guiada</a>` :
    b.kind === 'run' || b.kind === 'walk' ? `<button class="btn sm" data-act="logRun">Registrar</button>` :
    b.kind === 'bjj' ? `<button class="btn sm" data-act="logBjj">Registrar</button>` :
    b.kind === 'preseason' ? `<button class="btn sm" data-act="logPre">Registrar</button>` :
    (b.kind === 'football' || b.kind === 'basketball') ? `<button class="btn sm" data-act="logSport" data-sport="${b.kind}">Registrar</button>` :
    `<a class="btn sm" href="#/play/M">${icon('play')} Guiada</a>`;

  const rcard = (r) => {
    const isToday = r.day != null && weekday(date) === r.day;
    return `<a class="rcard ${isToday ? 'today' : ''}" href="#/entrenar/rutina/${r.id}">
      <div class="rfigs">${r.items.slice(0, 3).map((it) => EXERCISES[it.ex] ? figure(EXERCISES[it.ex].pose, { animate: false, thick: true }) : '').join('')}</div>
      <div class="rname">${esc(r.name)}</div>
      <div class="rtag">${esc(r.tag || r.note || '')}</div>
      <div class="rmeta"><span>${r.mode === 'circuit' ? `${r.rounds || 1}× circuito` : `${r.items.length} ejercicios`}</span><span>~${routineMinutes(r)}′</span></div>
      ${isToday ? '<span class="pill ok rtoday">Hoy</span>' : ''}
    </a>`;
  };

  el.innerHTML = `<header class="topbar"><div><div class="eyebrow">Training center</div><h1>Entrenar</h1></div><a class="icon-btn" href="#/entrenar/biblioteca" aria-label="Biblioteca de ejercicios">${icon('layers')}</a></header>
    <div class="stagger">
    ${active ? `<a class="banner glow" href="#/play/${esc(active.routine)}"><span class="bi">${icon('play')}</span><div class="grow"><b>Entrenamiento en curso</b><p>${esc(routines[active.routine]?.name || '')} · tocá para continuar</p></div>${icon('chev', 'chev')}</a>` : ''}
    ${deload ? `<div class="banner info"><span class="bi">${icon('moon')}</span><div class="grow"><b>Semana liviana activa</b><p>Las rutinas tienen una serie (o vuelta) menos.</p></div></div>` : ''}
    ${todayTrain.length ? `<section class="card today-train">
      <div class="eyebrow" style="margin-bottom:6px">Hoy</div>
      ${todayTrain.map((b) => `<div class="tt-row cat-${b.cat}"><span class="num muted">${b.tbd ? '—' : esc(b.start)}</span><span class="dot"></span><span class="grow">${esc(b.title)}${b.tbd ? ' <span class="pill warn">hora a confirmar</span>' : ''}</span>${actionFor(b)}</div>`).join('')}
    </section>` : ''}
    <div class="grid5">
      ${mini('Fútbol', fut, planned('football'), 'wf')}${mini('Básquet', bas, planned('basketball'), 'wk')}${mini('BJJ', bjj, planned('bjj'), 'wb')}${mini('Running', runs, planned('run'), 'wr')}${mini('Calist.', calis, planned('calisthenics'), 'wc')}
    </div>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Deportes</h2></div>
      <div class="grid3">
        ${['football', 'basketball'].map((k) => `<a class="card sport-card" href="#/entrenar/deporte/${k}"><span class="qi" style="--cat:${SPORTS[k].color}">${icon(SPORTS[k].icon)}</span><div style="font-weight:700;margin-top:8px">${SPORTS[k].label}</div><div class="xs muted">${SPORTS[k].days}</div></a>`).join('')}
        <a class="card sport-card" href="#/entrenar/bjj"><span class="qi" style="--cat:var(--c-acad)">${icon('bjj')}</span><div style="font-weight:700;margin-top:8px">BJJ</div><div class="xs muted">Mié · jue · vie · 10:30</div></a>
      </div>
    </section>

    <a class="card load-card zone-${ld.zone}" href="#/progreso/carga">
      <div class="row between"><div><div class="eyebrow">Carga de entrenamiento</div><div style="font-weight:700;font-size:17px;margin-top:2px">${esc(ld.label)}</div></div>
        <div class="num" style="text-align:right"><b style="font-size:22px">${countNum(ld.acute, 'acute')}</b><div class="xs muted">últimos 7 días</div></div></div>
      ${barChart({ bars: last7.map((d) => ({ label: DAYS_L[weekday(d)], v: ld.loads[d]?.total || 0 })), height: 90, empty: 'Registrá entrenamientos para ver tu carga.' })}
      <p class="xs muted">${esc(ld.text)}</p>
    </a>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Rutinas de calistenia</h2><a class="link" href="#/entrenar/biblioteca">Ejercicios</a></div>
      <div class="hscroll">${routineList(routines).map(rcard).join('')}<a class="rcard add" href="#/entrenar/editar/nuevo"><span class="add-ic">${icon('plus')}</span><div class="rname">Crear rutina</div><div class="rtag">Elegí ejercicios, series y modo</div></a></div>
    </section>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Running · Plan 5K</h2><a class="link" href="#/entrenar/correr">Plan completo</a></div>
      <div class="card">
        <div class="row between"><div><div class="eyebrow">${esc(run.phaseLabel)} · semana ${run.week}${run.attempt > 1 ? ` · repetición ${run.attempt - 1}` : ''}</div><div style="font-weight:700;font-size:17px;margin-top:3px">${esc(run.finished ? run.plan.label : run.sessionLabel)}</div></div>
          <div class="num" style="font-size:22px;font-weight:750">${run.done}<small class="muted" style="font-size:14px">/${run.total}</small></div></div>
        <div class="interval-list" style="margin:12px 0">${runIntervals(run.week, run.session).map((i) => `<i class="${i.t}" style="flex:${i.s}"></i>`).join('')}</div>
        ${run.finished ? `<p class="small muted" style="margin-bottom:10px">Completaste la semana. ¿Seguimos?</p>
          <div class="grid2"><button class="btn primary" data-act="runNext">${run.last ? 'Plan terminado' : `Pasar a semana ${run.week + 1}`}</button><button class="btn" data-act="runRepeat">Repetir semana</button></div>` :
          `<div class="row"><a class="btn primary grow" href="#/play-run">${icon('play')} Sesión guiada</a><button class="btn" data-act="logRun">Registrar</button></div>`}
        <div class="advice tone-${advice.tone}"><b>¿Corro hoy?</b> ${esc(advice.title)}. <span>${esc(advice.text)}</span></div>
        <p class="xs faint" style="margin-top:10px">${run.phase === 2 ? 'Lunes: calidad (venís del domingo de descanso). Sábado: rodaje suave.' : 'Lunes y sábado: sesión del plan.'} Con fútbol y básquet ya sumás muchos kilómetros: el resto de la semana, running solo si la app lo sugiere.</p>
      </div>
    </section>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Récords personales</h2></div>
      <div class="list">${[...new Set(routineList(routines).flatMap((r) => r.items.map((it) => it.ex)))].filter((x) => EXERCISES[x]).map((ex) => ({ ex, st: exerciseStats(hist, ex) })).filter((x) => x.st.pr).slice(0, 6)
        .map(({ ex, st }) => `<div class="li"><div class="ex-thumb">${figure(EXERCISES[ex].pose, { animate: false, thick: true })}</div><div class="grow"><div class="title">${esc(EXERCISES[ex].name)}</div><div class="sub">Mejor serie</div></div><b class="num" style="font-size:18px">${st.pr}${EXERCISES[ex].type === 'time' ? ' s' : ''}</b></div>`).join('')
        || '<div class="empty">Completá una rutina para ver tus récords.</div>'}
        ${maxKm ? `<div class="li"><span class="ico">${icon('run')}</span><div class="grow"><div class="title">Running más largo</div></div><b class="num" style="font-size:18px">${fmtNum1(maxKm)} km</b></div>` : ''}
      </div>
    </section>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Últimos entrenamientos</h2><a class="link" href="#/entrenar/historial">Todo</a></div>
      ${historyList(recent, routines)}
      <button class="btn block" data-act="mobility" style="margin-top:10px">${icon('habit')} Registrar movilidad</button>
    </section>
    </div>`;

  bind(el, {
    logRun: () => openRunForm(),
    logBjj: () => openBjjForm(),
    logPre: () => openPreseasonForm(),
    logSport: (b) => openSportForm(b.dataset.sport),
    mobility: () => openMobilityForm(),
    runNext: () => { if (run.last) { toast(`¡Plan completo! Repetí la semana ${RUN_PLAN.length} o seguí registrando tus salidas.`); return; } advanceRunWeek(false); toast(`Semana ${run.week + 1} activada`); bus.refresh(); },
    runRepeat: () => { advanceRunWeek(true); toast(`Repetís la semana ${run.week}`); bus.refresh(); },
    w: (b) => openWorkout(b.dataset.id),
  });
}

export function historyList(list, routines) {
  if (!list.length) return '<div class="list"><div class="empty">Todavía no registraste entrenamientos.</div></div>';
  const ico = { calisthenics: 'dumbbell', run: 'run', walk: 'run', bjj: 'bjj', mobility: 'habit', preseason: 'ball', football: 'ball', basketball: 'hoop' };
  const statTxt = (w) => SPORTS[w.type] ? SPORTS[w.type].stats.filter(([k]) => w.stats?.[k]).map(([k, l]) => `${w.stats[k]} ${l.toLowerCase()}`).join(' · ') : '';
  const title = (w) => w.type === 'calisthenics' ? (routines[w.routine]?.name || 'Calistenia') : w.type === 'run' ? 'Running' : w.type === 'walk' ? 'Caminata' : w.type === 'bjj' ? (w.attended === false ? 'BJJ (no asistió)' : 'BJJ') : w.type === 'preseason' ? `Fútbol (pretemporada)${w.sessionType ? ' · ' + w.sessionType : ''}${w.attended === false ? ' (no fue)' : ''}` : SPORTS[w.type] ? `${SPORTS[w.type].label}${w.sessionType ? ' · ' + w.sessionType : ''}${w.attended === false ? ' (no fue)' : ''}` : 'Movilidad';
  const sub = (w) => w.type === 'calisthenics' ? `${(w.sets || []).length} series · ${w.durationMin || '—'} min${w.rpe ? ` · esfuerzo ${w.rpe}/10` : ''}` :
    (w.type === 'run' || w.type === 'walk') ? [w.distanceKm ? `${fmtNum1(w.distanceKm)} km` : '', w.timeSec ? fmtClock(w.timeSec) : '', w.paceSec ? fmtPace(w.paceSec) : '', w.planWeek ? `plan S${w.planWeek}` : ''].filter(Boolean).join(' · ') :
    (w.type === 'bjj' || w.type === 'preseason' || SPORTS[w.type]) ? [w.durationMin ? `${w.durationMin} min` : '', w.rpe ? `intensidad ${w.rpe}/10` : '', statTxt(w)].filter(Boolean).join(' · ') : `${w.durationMin || '—'} min`;
  return `<div class="list">${list.map((w) => `<button class="li" data-act="w" data-id="${w.id}"><span class="ico">${icon(ico[w.type] || 'dumbbell')}</span><div class="grow"><div class="title">${esc(title(w))}${w.demo ? ' <span class="src demo">Demo</span>' : ''}</div><div class="sub">${esc(fmtShort(w.date))} · ${esc(sub(w))}</div></div>${icon('chev', 'chev')}</button>`).join('')}</div>`;
}

async function openWorkout(id) {
  const w = await db.get('workouts', id);
  if (!w) return;
  if (w.type === 'run' || w.type === 'walk') return openRunForm({ existing: w });
  if (w.type === 'bjj') return openBjjForm({ existing: w });
  if (w.type === 'preseason') return openPreseasonForm({ existing: w });
  if (SPORTS[w.type]) return openSportForm(w.type, { existing: w });
  const routines = await getConfig('routines');
  const byEx = {};
  for (const s of w.sets || []) (byEx[s.ex] = byEx[s.ex] || []).push(s);
  sheet({
    title: w.type === 'calisthenics' ? (routines[w.routine]?.name || 'Calistenia') : 'Movilidad',
    body: `<p class="small muted" style="margin:-4px 2px 12px">${esc(fmtShort(w.date))} · ${w.durationMin || '—'} min${w.rpe ? ` · esfuerzo ${w.rpe}/10` : ''}</p>
      ${Object.keys(byEx).length ? `<div class="list">${Object.entries(byEx).map(([ex, sets]) => `<div class="li"><div class="grow"><div class="title">${esc(EXERCISES[ex]?.name || ex)}</div></div><span class="num muted">${esc(setsTxt(sets))}</span></div>`).join('')}</div>` : ''}
      ${w.note ? `<div class="card" style="margin-top:12px"><div class="eyebrow">Notas</div><p style="margin-top:4px">${esc(w.note)}</p></div>` : ''}
      <button class="btn danger block" data-del style="margin-top:14px">Eliminar registro</button>`,
    onMount: (b, close) => b.querySelector('[data-del]').onclick = async () => { await db.del('workouts', w.id); close(); toast('Eliminado'); bus.refresh(); },
  });
}

// ---------------------------------------------------------------------------
async function renderRoutine(el, id) {
  const routines = await getConfig('routines');
  const r = routines[id];
  if (!r) { el.innerHTML = `${topbarSm('Rutina', '#/entrenar')}<div class="empty">Rutina no encontrada.</div>`; return; }
  const hist = await calisHistory();
  const circuit = r.mode === 'circuit';
  el.innerHTML = `${topbarSm(r.name, '#/entrenar', `<a class="icon-btn" href="#/entrenar/editar/${id}" aria-label="Editar rutina">${icon('edit')}</a>`)}
    <div class="card routine-hero">
      <div class="rfigs big">${r.items.slice(0, 4).map((it) => EXERCISES[it.ex] ? figure(EXERCISES[it.ex].pose, { thick: false }) : '').join('')}</div>
      <div class="eyebrow" style="margin-top:6px">${esc(r.tag || '')}${r.note ? ' · ' + esc(r.note) : ''}</div>
      <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><span class="pill">${circuit ? `Circuito · ${r.rounds || 1} ${(r.rounds || 1) === 1 ? 'vuelta' : 'vueltas'}` : `${r.items.length} ejercicios`}</span><span class="pill">~${routineMinutes(r)} min</span>${circuit ? `<span class="pill">${r.rest ?? 15}s entre ejercicios</span>` : ''}</div>
    </div>
    <div class="list stagger" style="margin-top:12px">
      ${r.items.map((it, i) => { const ex = EXERCISES[it.ex]; if (!ex) return ''; const st = exerciseStats(hist, it.ex); return `<button class="ex-row" data-act="ex" data-i="${i}">
        <div class="ex-thumb">${figure(ex.pose, { animate: false, hl: ex.hl, thick: true })}</div>
        <div class="grow"><div style="font-weight:600">${esc(ex.name)}</div><div class="xs muted">${circuit ? '' : `${it.sets} × `}${repsText(it)}${perSideTxt(ex)}${circuit ? '' : ` · descanso ${it.rest ?? ex.rest}s`}</div>
        ${st.last ? `<div class="xs faint">Última: ${esc(setsTxt(st.last.sets))}${st.pr ? ` · récord ${st.pr}${ex.type === 'time' ? 's' : ''}` : ''}</div>` : ''}</div>${icon('chev', 'chev')}</button>`; }).join('')}
    </div>
    <a class="btn primary block lg" href="#/play/${id}" style="margin-top:16px">${icon('play')} Empezar ${esc(r.name)}</a>
    <p class="xs faint" style="margin:12px 4px">Tocá un ejercicio para ver la técnica o ajustar series y repeticiones. Si sentís dolor (no esfuerzo), pará y usá la variante más fácil.</p>`;
  bind(el, { ex: (b) => exerciseSheet(routines, id, Number(b.dataset.i), hist) });
}

function exerciseBody(ex, hist, exId) {
  const sessions = hist.filter((w) => (w.sets || []).some((s) => s.ex === exId)).slice(0, 8).reverse();
  const series = sessions.map((w) => ({ x: fmtShort(w.date), y: Math.max(...w.sets.filter((s) => s.ex === exId).map((s) => s.reps || s.secs || 0)) }));
  return `<div class="fig-stage">${figure(ex.pose, { hl: ex.hl })}</div>
    <p style="margin:12px 2px">${esc(ex.desc)}</p>
    <div class="eyebrow" style="margin:14px 2px 6px">Técnica correcta</div><ol class="tech">${ex.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
    <div class="eyebrow" style="margin:14px 2px 6px">Errores comunes</div><ul class="tech">${ex.errors.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="banner info" style="margin-top:14px"><span class="bi">${icon('info')}</span><div class="grow"><b>Variante más fácil</b><p>${esc(ex.easier)}</p></div></div>
    ${series.length > 1 ? `<div class="eyebrow" style="margin:14px 2px 6px">Mejor serie por sesión</div><div class="card">${lineChart({ points: series, height: 120 })}</div>` : ''}`;
}

function exerciseSheet(routines, rid, i, hist) {
  const r = routines[rid], it = r.items[i];
  const ex = EXERCISES[it.ex];
  const st = exerciseStats(hist, it.ex);
  const circuit = r.mode === 'circuit';
  sheet({
    title: ex.name,
    body: `${exerciseBody(ex, hist, it.ex)}
      <div class="eyebrow" style="margin:16px 2px 8px">Ajustar en la rutina</div>
      <form>
        <div class="fields3">
          ${circuit ? '' : `<label class="field"><span>Series</span><input name="sets" inputmode="numeric" value="${it.sets}"></label>`}
          ${it.secs ? `<label class="field"><span>Segundos</span><input name="secs" inputmode="numeric" value="${it.secs}"></label>` :
          `<label class="field"><span>Reps mín.</span><input name="min" inputmode="numeric" value="${it.min}"></label><label class="field"><span>Reps máx.</span><input name="max" inputmode="numeric" value="${it.max}"></label>`}
        </div>
        ${circuit ? '' : `<label class="field"><span>Descanso (segundos)</span><input name="rest" inputmode="numeric" value="${it.rest ?? ex.rest}"></label>`}
        <button class="btn primary block">Guardar cambios</button>
      </form>
      ${st.pr ? `<p class="xs faint center" style="margin-top:12px">Récord: ${st.pr}${ex.type === 'time' ? ' s' : ' repeticiones'} en una serie</p>` : ''}`,
    onMount: (b, close) => {
      b.querySelector('form').onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        const n = (v, lo, hi) => { const x = parseInt(v, 10); return isFinite(x) ? Math.min(hi, Math.max(lo, x)) : null; };
        if (f.sets) it.sets = n(f.sets.value, 1, 8) ?? it.sets;
        if (it.secs) it.secs = n(f.secs.value, 5, 300) ?? it.secs;
        else { it.min = n(f.min.value, 1, 100) ?? it.min; it.max = Math.max(it.min, n(f.max.value, 1, 100) ?? it.max); }
        if (f.rest) it.rest = n(f.rest.value, 10, 300) ?? it.rest;
        await setConfig('routines', routines);
        close(); toast('Rutina actualizada'); bus.refresh();
      };
    },
  });
}

// ---------------------------------------------------------------------------
// Biblioteca y creador de rutinas
// ---------------------------------------------------------------------------
async function renderLibrary(el) {
  const hist = await calisHistory();
  el.innerHTML = `${topbarSm('Ejercicios', '#/entrenar')}
    <p class="small muted" style="margin:-4px 2px 12px">${Object.keys(EXERCISES).length} ejercicios en casa, sin equipamiento (solo una silla o una pared).</p>
    ${EX_GROUPS.map((g) => `<section class="section" style="margin-top:14px"><div class="section-head"><h2 class="eyebrow">${g}</h2></div>
      <div class="lib-grid">${Object.entries(EXERCISES).filter(([, e]) => e.group === g).map(([k, e]) => `<button class="lib-card" data-act="ex" data-id="${k}"><div class="lib-fig">${figure(e.pose, { animate: false, thick: true })}</div><div class="lib-name">${esc(e.name)}</div><div class="xs faint">${e.type === 'time' ? 'Tiempo' : 'Repeticiones'}${e.perSide ? ' · por lado' : ''}</div></button>`).join('')}</div>
    </section>`).join('')}`;
  bind(el, { ex: (b) => { const ex = EXERCISES[b.dataset.id]; sheet({ title: ex.name, body: exerciseBody(ex, hist, b.dataset.id) }); } });
}

function pickExercise(onPick) {
  sheet({
    title: 'Agregar ejercicio',
    body: EX_GROUPS.map((g) => `<div class="eyebrow" style="margin:12px 2px 8px">${g}</div><div class="lib-grid">${Object.entries(EXERCISES).filter(([, e]) => e.group === g).map(([k, e]) => `<button class="lib-card" data-pick="${k}"><div class="lib-fig">${figure(e.pose, { animate: false, thick: true })}</div><div class="lib-name">${esc(e.name)}</div></button>`).join('')}</div>`).join(''),
    onMount: (b, close) => b.addEventListener('click', (e) => { const p = e.target.closest('[data-pick]'); if (!p) return; close(); onPick(p.dataset.pick); }),
  });
}

let draft = null;
async function renderEditor(el, id) {
  const routines = await getConfig('routines');
  const isNew = id === 'nuevo';
  if (!draft || draft._for !== id) {
    draft = isNew ? { _for: id, id: 'u' + uid().slice(-6), name: '', tag: '', note: '', mode: 'sets', rounds: 3, rest: 20, roundRest: 60, items: [] } : { ...structuredClone(routines[id]), _for: id };
  }
  if (!isNew && !routines[id]) { el.innerHTML = `${topbarSm('Rutina', '#/entrenar')}<div class="empty">Rutina no encontrada.</div>`; return; }
  const d = draft;
  const circuit = d.mode === 'circuit';
  el.innerHTML = `${topbarSm(isNew ? 'Nueva rutina' : 'Editar rutina', isNew ? '#/entrenar' : `#/entrenar/rutina/${id}`)}
    <div class="card">
      <label class="field"><span>Nombre</span><input data-f="name" value="${esc(d.name)}" placeholder="Ej.: Core antes del trabajo"></label>
      <label class="field"><span>Descripción corta</span><input data-f="tag" value="${esc(d.tag || '')}" placeholder="Ej.: Core y movilidad"></label>
      <div class="field"><span>Modo</span><div class="seg"><button type="button" data-mode="sets" class="${!circuit ? 'on' : ''}">Series</button><button type="button" data-mode="circuit" class="${circuit ? 'on' : ''}">Circuito</button></div>
        <div class="hint">${circuit ? 'Una serie de cada ejercicio por vuelta: ideal para hacerlo rápido.' : 'Todas las series de un ejercicio y después el siguiente.'}</div></div>
      ${circuit ? `<div class="fields3">
        <label class="field"><span>Vueltas</span><input data-n="rounds" inputmode="numeric" value="${d.rounds || 3}"></label>
        <label class="field"><span>Pausa (s)</span><input data-n="rest" inputmode="numeric" value="${d.rest ?? 20}"></label>
        <label class="field"><span>Entre vueltas</span><input data-n="roundRest" inputmode="numeric" value="${d.roundRest ?? 60}"></label></div>` : ''}
    </div>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Ejercicios · ~${routineMinutes(d)} min</h2></div>
      <div class="list">${d.items.map((it, i) => { const ex = EXERCISES[it.ex]; if (!ex) return ''; return `<div class="ed-row">
        <div class="ex-thumb">${figure(ex.pose, { animate: false, thick: true })}</div>
        <div class="grow"><div style="font-weight:600;font-size:14.5px">${esc(ex.name)}</div>
          <div class="ed-fields">${circuit ? '' : `<label><input data-i="${i}" data-k="sets" inputmode="numeric" value="${it.sets}"><span>series</span></label>`}
          ${it.secs != null ? `<label><input data-i="${i}" data-k="secs" inputmode="numeric" value="${it.secs}"><span>seg</span></label>` : `<label><input data-i="${i}" data-k="max" inputmode="numeric" value="${it.max}"><span>reps</span></label>`}</div></div>
        <div class="ed-btns"><button class="icon-btn" data-up="${i}" aria-label="Subir">${icon('chev')}</button><button class="icon-btn" data-rm="${i}" aria-label="Quitar">${icon('x')}</button></div>
      </div>`; }).join('') || '<div class="empty">Agregá ejercicios para armar tu rutina.</div>'}</div>
      <button class="btn block" data-add style="margin-top:10px">${icon('plus')} Agregar ejercicio</button>
    </section>
    <button class="btn primary block lg" data-save style="margin-top:16px">Guardar rutina</button>
    ${!isNew && SEED_ROUTINES[id] ? '<button class="btn ghost block" data-reset style="margin-top:10px">Restaurar la versión original</button>' : ''}
    ${!isNew && !SEED_ROUTINES[id] ? '<button class="btn danger block" data-del style="margin-top:10px">Eliminar rutina</button>' : ''}`;

  el.querySelectorAll('[data-f]').forEach((x) => x.oninput = () => { d[x.dataset.f] = x.value; });
  el.querySelectorAll('[data-n]').forEach((x) => x.onchange = () => { const v = parseInt(x.value, 10); if (isFinite(v)) d[x.dataset.n] = Math.max(x.dataset.n === 'rounds' ? 1 : 0, Math.min(x.dataset.n === 'rounds' ? 10 : 300, v)); bus.refresh(); });
  el.querySelectorAll('[data-i]').forEach((x) => x.onchange = () => {
    const it = d.items[Number(x.dataset.i)], v = parseInt(x.value, 10); if (!isFinite(v)) return;
    if (x.dataset.k === 'max') { it.max = Math.max(1, v); it.min = Math.min(it.min ?? it.max, it.max); } else it[x.dataset.k] = Math.max(1, v);
  });
  el.onclick = async (e) => {
    const m = e.target.closest('[data-mode]'); if (m) { d.mode = m.dataset.mode; bus.refresh(); return; }
    const up = e.target.closest('[data-up]'); if (up) { const i = Number(up.dataset.up); if (i > 0) { [d.items[i - 1], d.items[i]] = [d.items[i], d.items[i - 1]]; bus.refresh(); } return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { d.items.splice(Number(rm.dataset.rm), 1); bus.refresh(); return; }
    if (e.target.closest('[data-add]')) { pickExercise((k) => { const ex = EXERCISES[k]; d.items.push(ex.type === 'time' ? { ex: k, sets: 2, secs: 30 } : { ex: k, sets: 3, min: 10, max: 10 }); bus.refresh(); }); return; }
    if (e.target.closest('[data-save]')) {
      if (!d.name.trim()) { toast('Ponele un nombre.'); return; }
      if (!d.items.length) { toast('Agregá al menos un ejercicio.'); return; }
      const out = { ...d }; delete out._for;
      routines[out.id] = out;
      await setConfig('routines', routines);
      draft = null; toast('Rutina guardada'); bus.go(`#/entrenar/rutina/${out.id}`); return;
    }
    if (e.target.closest('[data-reset]')) {
      if (!(await confirmDialog('Restaurar', `¿Volver “${d.name}” a la versión original de la app?`, { ok: 'Restaurar' }))) return;
      routines[id] = structuredClone(SEED_ROUTINES[id]); await setConfig('routines', routines); draft = null; toast('Restaurada'); bus.go(`#/entrenar/rutina/${id}`); return;
    }
    if (e.target.closest('[data-del]')) {
      if (!(await confirmDialog('Eliminar rutina', `¿Eliminar “${d.name}”? Los entrenamientos ya guardados no se borran.`, { ok: 'Eliminar', danger: true }))) return;
      delete routines[id]; await setConfig('routines', routines); draft = null; toast('Rutina eliminada'); bus.go('#/entrenar');
    }
  };
  return () => { el.onclick = null; };
}

// ---------------------------------------------------------------------------
async function renderPreseason(el) {
  const ps = settings().preseason;
  const list = (await db.all('workouts')).filter((w) => w.type === 'preseason').sort((a, b) => b.date.localeCompare(a.date));
  const date = today();
  const weeks = Array.from({ length: 6 }, (_, i) => mondayOf(addDays(date, -7 * (5 - i))));
  const sel = new Set(ps.days);
  let tbd = ps.tbd !== false;
  el.innerHTML = `${topbarSm('Pretemporada', '#/entrenar')}
    <div class="card hero-card">
      <div class="row"><span class="qi big" style="--cat:var(--c-venture)">${icon('ball')}</span><div class="grow"><div class="eyebrow">Fútbol</div><div style="font-weight:750;font-size:19px">${ps.configured && ps.days.length ? `${ps.days.length} ${ps.days.length === 1 ? 'día' : 'días'} por semana` : 'Configurá tu pretemporada'}</div><div class="xs muted">${ps.configured && ps.days.length ? (ps.tbd ? 'Hora a confirmar' : `${esc(ps.start)}–${esc(ps.end)}`) : 'Cuando sepas los días, cargalos acá y se suman a tu plan.'}</div></div></div>
    </div>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Días y horario</h2></div>
      <div class="card">
        <div class="chips" data-days>${WEEK_ORDER.map((d) => `<button type="button" class="chip ${sel.has(d) ? 'on' : ''}" data-d="${d}" style="min-width:44px;justify-content:center">${DAYS_S[d]}</button>`).join('')}</div>
        <label class="row" style="margin:14px 0"><span class="grow small">Todavía no sé el horario</span><input type="checkbox" class="switch" data-tbd ${tbd ? 'checked' : ''}></label>
        <div class="fields2 ${tbd ? 'hidden' : ''}" data-times>
          <label class="field"><span>Desde</span><input type="time" data-start value="${ps.start || '18:30'}"></label>
          <label class="field"><span>Hasta</span><input type="time" data-end value="${ps.end || '20:00'}"></label>
        </div>
        <button class="btn primary block" data-save>Guardar y sumar al plan</button>
        <p class="xs faint" style="margin-top:8px">Si coincide con BJJ o calistenia, ajustá ese día desde Plan semanal. Con mucha carga, priorizá dormir y comer bien.</p>
      </div>
    </section>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Sesiones por semana</h2></div>
      <div class="card">${barChart({ bars: weeks.map((m) => ({ label: `${Number(m.slice(8))}/${Number(m.slice(5, 7))}`, v: list.filter((w) => w.attended !== false && mondayOf(w.date) === m).length })), showValues: true, goal: ps.days.length || undefined, empty: 'Registrá tus sesiones para ver la asistencia.' })}</div>
    </section>
    <div class="grid2" style="margin-top:10px"><button class="btn primary" data-log>${icon('plus')} Registrar</button><a class="btn" href="#/entrenar/rutina/F">${icon('dumbbell')} Prevención</a></div>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Historial</h2></div>${historyList(list, {})}</section>`;
  el.querySelector('[data-days]').onclick = (e) => { const c = e.target.closest('[data-d]'); if (!c) return; const d = Number(c.dataset.d); sel.has(d) ? sel.delete(d) : sel.add(d); c.classList.toggle('on'); };
  el.querySelector('[data-tbd]').onchange = (e) => { tbd = e.target.checked; el.querySelector('[data-times]').classList.toggle('hidden', tbd); };
  el.querySelector('[data-save]').onclick = async () => {
    const start = el.querySelector('[data-start]').value, end = el.querySelector('[data-end]').value;
    if (!tbd && (!start || !end || end <= start)) { toast('Revisá el horario.'); return; }
    await savePreseason({ days: [...sel].sort(), tbd, start: tbd ? '' : start, end: tbd ? '' : end });
    toast(sel.size ? 'Pretemporada sumada a tu plan' : 'Pretemporada quitada del plan'); bus.refresh();
  };
  el.querySelector('[data-log]').onclick = () => openPreseasonForm();
  bind(el, { w: (b) => openWorkout(b.dataset.id) });
}

// ---------------------------------------------------------------------------
async function renderSport(el, sport) {
  const sp = SPORTS[sport] || SPORTS.football;
  const date = today();
  const all = (await db.all('workouts')).filter((w) => w.type === sport || (sport === 'football' && w.type === 'preseason')).sort((a, b) => a.date.localeCompare(b.date));
  const att = all.filter((w) => w.attended !== false);
  const weeks = Array.from({ length: 8 }, (_, i) => mondayOf(addDays(date, -7 * (7 - i))));
  const plan = await getConfig('plan');
  const perWeek = Object.values(plan).filter((d) => d.blocks.some((b) => b.kind === sport && b.track)).length;
  const bars = weeks.map((m) => ({ label: `${Number(m.slice(8))}/${Number(m.slice(5, 7))}`, v: att.filter((w) => mondayOf(w.date) === m).length }));
  const rpe = att.filter((w) => w.rpe).slice(-12).map((w) => ({ x: fmtShort(w.date), y: w.rpe }));
  const totals = Object.fromEntries(sp.stats.map(([k]) => [k, att.reduce((a, w) => a + (w.stats?.[k] || 0), 0)]));
  const minutes = att.reduce((a, w) => a + (w.durationMin || 0), 0);
  const games = att.filter((w) => w.sessionType === 'Partido');
  el.innerHTML = `${topbarSm(sp.label, '#/entrenar', `<button class="icon-btn" data-act="log" aria-label="Registrar">${icon('plus')}</button>`)}
    <div class="stagger">
    <div class="card hero-card">
      <div class="row"><span class="qi big" style="--cat:${sp.color}">${icon(sp.icon)}</span><div class="grow"><div class="eyebrow">${esc(sp.days)}</div><div style="font-weight:750;font-size:19px">${att.length} ${att.length === 1 ? 'sesión' : 'sesiones'} registradas</div><div class="xs muted">${Math.round(minutes / 60)} h en total${games.length ? ` · ${games.length} ${games.length === 1 ? 'partido' : 'partidos'}` : ''}</div></div></div>
      <div class="grid${sp.stats.length}" style="margin-top:12px">${sp.stats.map(([k, l]) => `<div class="stat mini"><div class="label">${l}</div><div class="value">${countNum(totals[k], 'st-' + k)}</div></div>`).join('')}</div>
    </div>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Asistencia por semana</h2></div>
      <div class="card">${barChart({ bars, goal: perWeek || undefined, showValues: true, max: perWeek || undefined, empty: 'Registrá tus sesiones para ver la asistencia.' })}<div class="legend"><span><i></i>Sesiones</span>${perWeek ? `<span><i class="soft"></i>En tu plan: ${perWeek}</span>` : ''}</div></div></section>
    ${rpe.length > 1 ? `<section class="section"><div class="section-head"><h2 class="eyebrow">Intensidad percibida</h2></div><div class="card">${lineChart({ points: rpe, min: 0, max: 10 })}</div></section>` : ''}
    <a class="card section" href="#/play/${sport === 'football' ? 'F' : 'M'}" style="display:flex;gap:12px;align-items:center;margin-top:12px"><span class="qi" style="--cat:var(--c-personal)">${icon(sport === 'football' ? 'dumbbell' : 'habit')}</span><div class="grow"><b>${sport === 'football' ? 'Prevención para fútbol' : 'Movilidad después del básquet'}</b><div class="xs muted">${sport === 'football' ? 'Tobillos, isquios y core: menos lesiones' : '10 minutos para soltar cadera, espalda y tobillos'}</div></div>${icon('chev', 'chev')}</a>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Sesiones</h2></div>${historyList(all.slice().reverse(), {})}</section>
    <button class="btn primary block lg" data-act="log" style="margin-top:14px">${icon('plus')} Registrar ${sp.label.toLowerCase()}</button>
    </div>`;
  bind(el, { log: () => openSportForm(sport), w: (b) => openWorkout(b.dataset.id) });
}

/** Mejor 5K: salidas de 4,9 a 5,6 km, llevadas a 5 km. */
export function best5k(works) {
  const c = works.filter((w) => w.type === 'run' && w.timeSec && w.distanceKm >= 4.9 && w.distanceKm <= 5.6).map((w) => ({ sec: Math.round(w.timeSec * 5 / w.distanceKm), date: w.date }));
  return c.length ? c.reduce((m, x) => (x.sec < m.sec ? x : m)) : null;
}

async function renderRun(el) {
  const run = await runPlanStatus();
  const works = (await db.all('workouts')).filter((w) => w.type === 'run' || w.type === 'walk').sort((a, b) => a.date.localeCompare(b.date));
  const date = today();
  const weeks = Array.from({ length: 8 }, (_, i) => mondayOf(addDays(date, -7 * (7 - i))));
  const kmBars = weeks.map((m) => ({ label: `${Number(m.slice(8))}/${Number(m.slice(5, 7))}`, v: round1(works.filter((w) => mondayOf(w.date) === m).reduce((a, w) => a + (w.distanceKm || 0), 0)) }));
  const paces = works.filter((w) => w.type === 'run' && w.paceSec).slice(-12).map((w) => ({ x: fmtShort(w.date), y: w.paceSec / 60 }));

  const b5 = best5k(works);
  const tests = works.filter((w) => w.type === 'run' && w.planWeek > RUN_PHASE1_WEEKS && w.distanceKm >= 4.9 && w.timeSec).map((w) => ({ x: fmtShort(w.date), y: (w.timeSec * 5 / w.distanceKm) / 60 }));
  el.innerHTML = `${topbarSm('Plan 5K', '#/entrenar')}
    <div class="card tint">
      <div class="eyebrow">${esc(run.phaseLabel)} · semana ${run.week} de ${RUN_PLAN.length}</div>
      <div style="font-size:21px;font-weight:750;letter-spacing:-.02em;margin-top:4px">${esc(run.finished ? run.plan.label : run.sessionLabel)}</div>
      <p class="small muted" style="margin-top:4px">${run.phase === 2 ? 'Entrada en calor caminando y trotando + bloque + vuelta a la calma' : '5′ caminando de entrada en calor + bloque + 5′ de vuelta a la calma'} · ${run.done} de ${run.total} sesiones hechas</p>
      <div class="interval-list" style="margin:14px 0 6px">${runIntervals(run.week, run.session).map((i) => `<i class="${i.t}" style="flex:${i.s}"></i>`).join('')}</div>
      <div class="legend"><span><i style="background:color-mix(in srgb,var(--accent) 35%,var(--track))"></i>Trote</span>${run.phase === 2 ? '<span><i style="background:var(--accent)"></i>Rápido</span>' : ''}<span><i class="mute"></i>Caminata</span></div>
      ${run.finished ? `<div class="grid2" style="margin-top:14px"><button class="btn primary" data-act="next">${run.last ? 'Plan terminado' : `Semana ${run.week + 1}`}</button><button class="btn" data-act="repeat">Repetir</button></div>`
        : `<div class="row" style="margin-top:14px"><a class="btn primary grow" href="#/play-run">${icon('play')} Sesión guiada</a><button class="btn" data-act="log">Registrar</button></div>`}
    </div>
    ${b5 ? `<div class="grid2 section" style="margin-top:12px">
      <div class="card stat"><div class="eyebrow">Mejor 5K</div><div class="num big-stat">${fmtClock(b5.sec)}</div><div class="xs faint">${fmtShort(b5.date)} · ${fmtPace(b5.sec / 5)}</div></div>
      <div class="card stat"><div class="eyebrow">Próximo objetivo</div><div class="num big-stat">${fmtClock(Math.max(b5.sec - 120, 1200))}</div><div class="xs faint">2 minutos menos en 6 semanas</div></div></div>` : ''}
    <div class="banner info section" style="margin-top:12px"><span class="bi">${icon('info')}</span><div class="grow"><b>Running 2 veces por semana</b><p>Lunes y sábado, los días sin fútbol. Con 4 entrenamientos de fútbol y 3 de básquet ya corrés muchísimo: más running sumaría impacto en rodillas y tobillos sin mejorar tu 5K. ${run.phase === 2 ? 'En la fase 2 la primera sesión de la semana es de calidad y la segunda, rodaje suave.' : ''} Cada semana del plan se completa con ${run.total} sesiones.</p></div></div>
    ${tests.length > 1 ? `<section class="section"><div class="section-head"><h2 class="eyebrow">Tus tests de 5K (min)</h2></div><div class="card">${lineChart({ points: tests, yFmt: (v) => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}` })}</div></section>` : ''}
    <section class="section"><div class="section-head"><h2 class="eyebrow">Progresión completa</h2></div>
      ${[1, 2].map((ph) => `<div class="eyebrow" style="margin:${ph === 1 ? 0 : 14}px 4px 8px">${ph === 1 ? 'Fase 1 · Llegar a 5K' : 'Fase 2 · 5K más rápido'}</div>
      <div class="list">${RUN_PLAN.filter((w) => (w.week > RUN_PHASE1_WEEKS ? 2 : 1) === ph).map((w) => `<div class="li ${w.week < run.week ? 'dim' : ''}"><span class="ico num" style="font-weight:700;${w.week === run.week ? 'background:var(--accent);color:var(--accent-ink)' : ''}">${w.week}</span><div class="grow">${w.sessions ? w.sessions.map((x) => `<div class="title" style="font-size:14px"><span class="faint">${x.kind} ·</span> ${esc(x.label)}</div>`).join('') : `<div class="title" style="font-size:14.5px">${esc(w.label)}</div>`}</div>${w.week < run.week ? icon('check', 'chev') : ''}</div>`).join('')}</div>`).join('')}
    </section>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Kilómetros por semana</h2></div><div class="card">${barChart({ bars: kmBars, showValues: true, empty: 'Registrá tus salidas para ver los km.' })}</div></section>
    ${paces.length > 1 ? `<section class="section"><div class="section-head"><h2 class="eyebrow">Ritmo (min/km)</h2></div><div class="card">${lineChart({ points: paces, yFmt: (v) => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}` })}<p class="xs faint" style="margin-top:6px">Más abajo = más rápido. El ritmo varía con el calor y el cansancio: mirá la tendencia.</p></div></section>` : ''}
    <section class="section"><div class="section-head"><h2 class="eyebrow">Salidas</h2></div>${historyList(works.slice().reverse().slice(0, 15), await getConfig('routines'))}</section>`;

  bind(el, {
    log: () => openRunForm(),
    next: () => { if (run.last) { toast('¡Completaste el plan!'); return; } advanceRunWeek(false); bus.refresh(); },
    repeat: () => { advanceRunWeek(true); bus.refresh(); },
    w: (b) => openWorkout(b.dataset.id),
  });
}

async function renderBjj(el) {
  const date = today();
  const list = (await db.all('workouts')).filter((w) => w.type === 'bjj').sort((a, b) => a.date.localeCompare(b.date));
  const weeks = Array.from({ length: 8 }, (_, i) => mondayOf(addDays(date, -7 * (7 - i))));
  const att = weeks.map((m) => ({ label: `${Number(m.slice(8))}/${Number(m.slice(5, 7))}`, v: list.filter((w) => w.attended !== false && mondayOf(w.date) === m).length }));
  const rpe = list.filter((w) => w.rpe).slice(-12).map((w) => ({ x: fmtShort(w.date), y: w.rpe }));
  el.innerHTML = `${topbarSm('BJJ', '#/entrenar', `<button class="icon-btn" data-act="log" aria-label="Nueva sesión">${icon('plus')}</button>`)}
    <section><div class="section-head"><h2 class="eyebrow">Asistencia por semana</h2></div><div class="card">${barChart({ bars: att, goal: 3, showValues: true, max: 3, empty: 'Registrá tus sesiones para ver la asistencia.' })}<div class="legend"><span><i></i>Sesiones</span><span><i class="soft"></i>Objetivo: 3</span></div></div></section>
    ${rpe.length > 1 ? `<section class="section"><div class="section-head"><h2 class="eyebrow">Intensidad percibida</h2></div><div class="card">${lineChart({ points: rpe, min: 0, max: 10 })}</div></section>` : ''}
    <a class="card section" href="#/play/M" style="display:flex;gap:12px;align-items:center;margin-top:12px"><span class="qi" style="--cat:var(--c-personal)">${icon('habit')}</span><div class="grow"><b>Movilidad post-BJJ</b><div class="xs muted">10 minutos guiados para soltar espalda y cadera</div></div>${icon('chev', 'chev')}</a>
    <section class="section"><div class="section-head"><h2 class="eyebrow">Sesiones</h2></div>${historyList(list.slice().reverse(), {})}</section>
    <button class="btn primary block lg" data-act="log" style="margin-top:14px">${icon('plus')} Registrar sesión</button>`;
  bind(el, { log: () => openBjjForm(), w: (b) => openWorkout(b.dataset.id) });
}

async function renderHistory(el) {
  const routines = await getConfig('routines');
  const list = (await db.all('workouts')).sort((a, b) => (b.date + (b.at || 0)).localeCompare(a.date + (a.at || 0)));
  const byWeek = {};
  for (const w of list) (byWeek[mondayOf(w.date)] = byWeek[mondayOf(w.date)] || []).push(w);
  el.innerHTML = `${topbarSm('Historial', '#/entrenar')}
    ${Object.entries(byWeek).map(([m, ws]) => `<section class="section" style="margin-top:14px"><div class="section-head"><h2 class="eyebrow">Semana del ${esc(fmtShort(m))}</h2><span class="xs faint">${ws.length} registros</span></div>${historyList(ws, routines)}</section>`).join('') || '<div class="empty card">Todavía no hay entrenamientos.</div>'}`;
  bind(el, { w: (b) => openWorkout(b.dataset.id) });
}
