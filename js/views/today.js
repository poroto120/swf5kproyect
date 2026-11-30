// HOY — panel principal: progreso, "Ahora", readiness, plan del día, energía, hábitos y tareas.
import * as db from '../db.js';
import {
  settings, updateSettings, dayProgress, getConfig, habitContext, habitDueOn, habitDoneOn, habitLinkedOn, weekDoneCount, habitStreak,
  toggleHabit, setBlockStatus, saveRecovery, isExamMode, isDeload, planVersion, foodsOn, foodTotals, nutritionTargets,
  plannedSport, waterTarget, runPlanStatus,
} from '../store.js';
import { todayReadiness, runAdvice } from '../load.js';
import { today, fmtLong, greeting, nowMin, toMin, fmtHM, esc, addDays, weekday, uid, isoWeek, daysBetween, isStandalone, isIOS, fmtDur } from '../util.js';
import { icon, ring, bind, sheet, toast, statusLabel, LOGO, countNum, celebrate, celebrateAt } from '../ui.js';
import { bus } from '../bus.js';
import { openSleepForm, openWellnessForm, openBjjForm, openRunForm, openTaskForm, addWater, toggleMealSlot, openPreseasonForm, openSportForm } from '../quicklog.js';
import { openFoodPicker } from './nutrition.js';
import { upcomingToday } from '../reminders.js';
import { MEAL_SLOTS, KINDS, SPORTS } from '../seed.js';

const DONE = (s) => s === 'done' || s === 'modified';
const addMin = (hhmm, m) => { const v = toMin(hhmm) + m; return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; };
const fmtK = (v) => Math.round(v).toLocaleString('es-PY');

function primaryAction(b) {
  if (b.kind === 'calisthenics') return { href: `#/play/${b.routine || 'A'}`, label: 'Empezar rutina', icon: 'play' };
  if (b.kind === 'run' && b.plan5k) return { href: '#/play-run', label: 'Sesión guiada', icon: 'play' };
  return null;
}

export async function render(el) {
  const date = today();
  const s = settings();
  const p = await dayProgress(date);
  const [habits, ctx, tasksAll, reminders, checkin, pv, foods, targets] = await Promise.all([
    getConfig('habits'), habitContext(addDays(date, -60), date), db.all('tasks'), upcomingToday(3), db.get('checkins', isoWeek(date)),
    planVersion(), foodsOn(date), nutritionTargets(),
  ]);
  const [{ r: rd, load: ldst }, sport, wt, runSt] = await Promise.all([todayReadiness(p.rec), plannedSport(date), waterTarget(date), runPlanStatus()]);
  const rec = p.rec;
  const now = nowMin();
  const tracked = p.tracked;
  const doneCount = tracked.filter((b) => DONE(p.day.statuses[b.id]?.s)).length;
  const required = tracked.filter((b) => !b.optional).length;
  const timed = p.blocks.filter((b) => b.start);
  const current = timed.find((b) => b.track && !p.day.statuses[b.id] && toMin(b.start) <= now && now < (b.end ? toMin(b.end) : toMin(b.start) + 30));
  const next = timed.find((b) => b.track && !p.day.statuses[b.id] && toMin(b.start) > now);
  const focus = current || next;
  const dueHabits = habits.filter((h) => h.freq !== 'times' && habitDueOn(h, date));
  const flexHabits = habits.filter((h) => h.active && h.freq === 'times' && (weekDoneCount(h, date, ctx) < h.times || habitDoneOn(h, ctx[date])));
  const habitsDone = dueHabits.filter((h) => habitDoneOn(h, ctx[date])).length;
  const showFlex = sessionStorage.getItem('p5k:showFlex') === '1';
  const tasks = tasksAll.filter((t) => (!t.done && t.date <= date) || (t.done && t.doneDate === date)).sort((a, b) => a.done - b.done || a.date.localeCompare(b.date));
  const showAll = sessionStorage.getItem('p5k:showAllBlocks') === '1';
  const water = p.day.water || 0;
  const name = s.profile.name ? `, ${esc(s.profile.name)}` : '';
  const runHabit = habits.find((h) => h.link === 'run' && h.active);
  const runStreak = runHabit ? habitStreak(runHabit, ctx, date).n : 0;
  const tot = foodTotals(foods);
  const showKcal = s.nutrition.show;
  const kcalPct = targets.kcal ? Math.min(100, Math.round((tot.kcal / targets.kcal) * 100)) : 0;

  // ---- Banners
  const banners = [];
  if (pv < 3) banners.push(`<a class="banner glow" href="#/novedades"><span class="bi">${icon('sparkle')}</span><div class="grow"><b>Tu rutina v3 está lista</b><p>Fútbol, básquet, BJJ a la mañana y running 2 veces por semana. Revisala y aplicala cuando quieras.</p></div>${icon('chev', 'chev')}</a>`);
  if (isIOS() && !isStandalone() && !s.dismissInstall) banners.push(`<div class="banner info"><span class="bi">${icon('phone')}</span><div class="grow"><b>Instalá PROJECT 5K</b><p>En Safari: Compartir → “Añadir a pantalla de inicio”. Los datos de la app instalada son independientes de Safari.</p><div class="row" style="margin-top:8px"><a class="link-btn" href="#/instalar">Ver guía</a><button class="link-btn faint" data-act="dismissInstall">Ocultar</button></div></div></div>`);
  const intern = s.internship?.start ? daysBetween(date, s.internship.start) : null;
  if (intern != null && intern >= 0 && intern <= 21) banners.push(`<a class="banner info" href="#/plan"><span class="bi">${icon('work')}</span><div class="grow"><b>${intern === 0 ? 'Hoy empieza tu pasantía' : `Tu pasantía empieza en ${intern} ${intern === 1 ? 'día' : 'días'}`}</b><p>Cuando quieras, armamos la rutina con el horario de trabajo. En Plan semanal podés volver a la rutina anterior o editarla.</p></div>${icon('chev', 'chev')}</a>`);
  if (s.demo) banners.push(`<div class="banner demo warn"><span class="bi">${icon('info')}</span><div class="grow"><b>Datos de demostración activos</b><p>Las gráficas incluyen datos de ejemplo.</p><a class="link-btn" href="#/datos">Eliminar datos demo</a></div></div>`);
  if (isExamMode(date)) banners.push(`<div class="banner"><span class="bi">${icon('book')}</span><div class="grow"><b>Modo exámenes hasta el ${esc(s.examUntil.split('-').reverse().slice(0, 2).join('/'))}</b><p>Running y emprendimiento son opcionales.</p></div></div>`);
  if (isDeload(date)) banners.push(`<div class="banner info"><span class="bi">${icon('moon')}</span><div class="grow"><b>Semana liviana</b><p>Menos carga para recuperar, hasta el ${esc(s.deloadUntil.split('-').reverse().slice(0, 2).join('/'))}.</p></div></div>`);
  if (weekday(date) === 0 && !checkin) banners.push(`<a class="banner" href="#/control"><span class="bi">${icon('sparkle')}</span><div class="grow"><b>Control semanal</b><p>Cinco minutos para revisar la semana y planificar la próxima.</p></div>${icon('chev', 'chev')}</a>`);
  const hasData = (await db.count('days')) + (await db.count('workouts')) > 3;
  if (hasData && (!s.lastBackup || daysBetween(s.lastBackup.slice(0, 10), date) >= 7)) banners.push(`<a class="banner warn" href="#/datos"><span class="bi">${icon('db')}</span><div class="grow"><b>Hacé una copia de seguridad</b><p>${s.lastBackup ? 'La última fue hace más de una semana.' : 'Todavía no hiciste ninguna.'} Tus datos viven solo en este iPhone.</p></div>${icon('chev', 'chev')}</a>`);

  const habitChip = (h) => { const on = habitDoneOn(h, ctx[date]); const auto = habitLinkedOn(h, ctx[date]); return `<button class="chip ${on ? 'on' : ''}" data-act="habit" data-id="${h.id}" data-key="hab-${h.id}" data-state="${on ? 1 : 0}">${icon('check', 'tick')}${esc(h.name)}${auto ? ' <span class="faint xs">auto</span>' : ''}${h.freq === 'times' ? ` <span class="faint xs">${weekDoneCount(h, date, ctx)}/${h.times}</span>` : ''}</button>`; };

  const blockRow = (b) => {
    const st = p.day.statuses[b.id];
    const isNow = current?.id === b.id;
    if (!b.track) {
      if (!showAll) return '';
      return `<div class="block passive cat-${b.cat}"><span class="time">${esc(b.start)}</span><div class="body"><div class="t">${esc(b.title)}</div></div></div>`;
    }
    const sub = st ? `${statusLabel[st.s]}${st.note ? ' · ' + esc(st.note) : ''}` :
      b.tbd ? '<span class="pill warn">Hora a confirmar</span>' :
      b.modeNote ? esc(b.modeNote) : b.optional ? 'Opcional' : b.end ? `${esc(b.start)}–${esc(b.end)}` : '';
    const pa = primaryAction(b);
    return `<div class="block swipe cat-${b.cat} ${isNow ? 'now' : ''} ${st ? 'is-' + st.s : ''}" data-id="${b.id}">
      <div class="swipe-bg">${icon('check')}<span>Completar</span></div>
      <div class="swipe-fg">
        <span class="time">${b.tbd ? '—' : esc(b.start)}</span>
        <div class="body"><div class="t"><span class="dot"></span>${esc(b.title)}${b.priority ? ' <span class="pill ok">Prioridad</span>' : ''}</div>
          <div class="s">${sub}</div>${pa && !st ? `<a class="link-btn" href="${pa.href}" style="font-size:13px">${pa.label} →</a>` : ''}</div>
        <button class="more-btn" data-act="status" data-id="${b.id}" aria-label="Más opciones">${icon('dots')}</button>
        <button class="check ${st ? st.s : ''}" data-act="check" data-id="${b.id}" data-key="blk-${b.id}" data-state="${st?.s || ''}" aria-label="Marcar ${esc(b.title)}">${icon(st?.s === 'skipped' ? 'x' : st?.s === 'postponed' ? 'clock' : st?.s === 'modified' ? 'edit' : 'check')}</button>
      </div>
    </div>`;
  };

  // ---- Tarjeta "Ahora"
  let nowCard = '';
  if (focus) {
    const isCur = focus === current;
    const mins = isCur ? (focus.end ? toMin(focus.end) - now : null) : toMin(focus.start) - now;
    const when = isCur ? (mins != null ? `termina en ${fmtDur(mins)}` : 'ahora') : (mins <= 90 ? `en ${fmtDur(mins)}` : `a las ${focus.start}`);
    const pa = primaryAction(focus);
    nowCard = `<section class="now-card cat-${focus.cat} ${isCur ? 'live' : ''}">
      <div class="row between"><span class="eyebrow">${isCur ? '<i class="live-dot"></i>Ahora' : 'Próximo'} · ${esc(when)}</span><span class="pill">${esc(focus.start)}${focus.end ? '–' + esc(focus.end) : ''}</span></div>
      <div class="now-title">${esc(focus.title)}</div>
      <div class="row" style="margin-top:12px">
        ${pa ? `<a class="btn primary grow" href="${pa.href}">${icon(pa.icon)} ${pa.label}</a>` : `<button class="btn primary grow" data-act="nowDone" data-id="${focus.id}">${icon('check')} Completar</button>`}
        <button class="btn" data-act="status" data-id="${focus.id}" aria-label="Opciones">${icon('dots')}</button>
      </div>
    </section>`;
  } else if (tracked.length) {
    nowCard = `<section class="now-card done-all"><div class="eyebrow">Día cerrado</div><div class="now-title">${doneCount >= required ? 'Cumpliste todo lo de hoy' : 'No quedan actividades por hoy'}</div><p class="small muted" style="margin-top:4px">Registrá comidas, agua y cómo dormiste para cerrar el día.</p></section>`;
  }

  // ---- Readiness
  const rdColor = rd ? { ok: 'var(--accent)', warn: 'var(--warn)', bad: 'var(--bad)' }[rd.level] : '';
  const readinessCard = rd ? `<button class="card rd-card" data-act="wellness">
      ${ring(rd.score, { size: 64, stroke: 7, key: 'rd', color: rdColor, label: `<b style="font-size:20px">${countNum(rd.score, 'rdn')}</b>` })}
      <div class="grow" style="text-align:left"><div class="eyebrow">Readiness</div><div style="font-weight:700;font-size:16px;margin-top:2px">${esc(rd.label)}</div><p class="xs muted" style="margin-top:2px">${esc(rd.text)}</p></div>
    </button>` : `<div class="card">
      <div class="row between"><b style="font-size:15px">¿Cómo llegás hoy?</b><button class="link-btn" data-act="wellness">Detalle</button></div>
      <div class="row" style="margin-top:10px;gap:10px"><span class="small muted" style="width:62px">Energía</span><div class="scale grow" data-quick="energy">${[1, 2, 3, 4, 5].map((v) => `<button data-v="${v}">${v}</button>`).join('')}</div></div>
      <div class="row" style="margin-top:8px;gap:10px"><span class="small muted" style="width:62px">Fatiga</span><div class="scale grow" data-quick="fatigue">${[1, 2, 3, 4, 5].map((v) => `<button data-v="${v}">${v}</button>`).join('')}</div></div>
      <p class="xs faint" style="margin-top:8px">Con esto y tu sueño calculo tu readiness del día.</p>
    </div>`;

  // ---- Energía (comida)
  const energyCard = `<div class="card">
    ${showKcal ? `<div class="row" style="gap:14px">
      ${ring(kcalPct, { size: 72, stroke: 8, key: 'kcal', color: 'var(--c-food)', label: `<b style="font-size:15px">${countNum(Math.round(tot.kcal), 'kcaln')}</b>`, sub: 'kcal' })}
      <div class="grow">
        <div class="small"><b>${fmtK(tot.kcal)}</b><span class="muted"> de ≈${targets.kcal ? fmtK(targets.kcal) : '—'} kcal</span></div>
        <div class="small" style="margin-top:2px"><b>${Math.round(tot.prot)} g</b><span class="muted"> proteína${targets.protein ? ` · ref. ${targets.protein.min}–${targets.protein.max} g` : ''}</span></div>
        <div class="bar" style="margin-top:7px"><i style="width:${targets.protein ? Math.min(100, (tot.prot / targets.protein.min) * 100) : 0}%;background:var(--c-sport)"></i></div>
      </div>
      <button class="icon-btn add-food" data-act="addFood" aria-label="Agregar comida">${icon('plus')}</button>
    </div><div class="divider"></div>` : ''}
    <div class="meal-strip">${MEAL_SLOTS.map((m) => { const on = p.meals.some((x) => x.slot === m.id && x.done); return `<button class="meal-pip ${on ? 'on' : ''}" data-act="meal" data-slot="${m.id}" data-key="meal-${m.id}" data-state="${on ? 1 : 0}"><span class="mp">${icon('check')}</span>${m.name.replace('Media mañana', 'Media m.')}</button>`; }).join('')}</div>
    <div class="divider"></div>
    <div class="water">
      <span class="ico" style="color:var(--info)">${icon('drop')}</span>
      <div class="grow"><div class="small"><b class="num">${water}</b><span class="muted"> de ${wt.total} vasos${wt.extra ? ` · ${wt.base} + ${wt.extra} por deporte` : ''}</span></div><div class="glasses" style="margin-top:6px">${Array.from({ length: Math.max(wt.total, water) }, (_, i) => `<i class="${i < water ? 'on' : ''} ${i >= wt.base ? 'extra' : ''}"></i>`).join('')}</div></div>
      <button class="icon-btn" data-act="water-" aria-label="Quitar vaso">${icon('minus')}</button>
      <button class="icon-btn" data-act="water+" aria-label="Sumar vaso" style="background:color-mix(in srgb,var(--info) 18%,transparent);color:var(--info)">${icon('plus')}</button>
    </div>
  </div>`;

  const theme = (await getConfig('plan'))[weekday(date)]?.theme || '';

  // ---- ¿Corro hoy?
  const runBlock = p.blocks.find((b) => b.kind === 'run' && b.track);
  const adv = runAdvice({ runBlock, sportMin: sport.teamMin, sportNames: sport.teamNames, rd, zone: ldst.zone, runStatus: runSt });
  const runDone = runBlock && DONE(p.day.statuses[runBlock.id]?.s);
  const adviceCard = runDone ? '' : `<a class="card advice-card tone-${adv.tone}" href="${adv.href || '#/entrenar/correr'}">
    <span class="qi" style="--cat:${adv.tone === 'ok' ? 'var(--accent)' : adv.tone === 'warn' ? 'var(--warn)' : adv.tone === 'bad' ? 'var(--bad)' : 'var(--c-personal)'}">${icon(adv.tone === 'rest' ? 'moon' : 'run')}</span>
    <div class="grow"><div class="eyebrow">¿Corro hoy?</div><div style="font-weight:700;font-size:15.5px;margin-top:2px">${esc(adv.title)}</div><p class="xs muted" style="margin-top:2px">${esc(adv.text)}</p></div>
  </a>`;

  // ---- Combustible del día (si hay 2 o más sesiones)
  const sessions = sport.list.filter((b) => b.kind !== 'calisthenics' || sport.list.length > 1).sort((a, b) => a.start.localeCompare(b.start));
  let fuelCard = '';
  if (sessions.length >= 2) {
    const tips = [];
    const name = (b) => ({ football: 'fútbol', basketball: 'básquet', bjj: 'BJJ', run: 'running', calisthenics: 'calistenia', preseason: 'fútbol' })[b.kind];
    const first = sessions[0];
    if (first.kind === 'run' && toMin(first.start) < 9 * 60) tips.push({ t: addMin(first.start, -25), txt: 'Antes de correr: un vaso de agua y, si tenés hambre, media banana. El desayuno completo, después.' });
    else tips.push({ t: addMin(first.start, -60), txt: `Desayuno 1 h antes del ${name(first)}: pan, avena o banana + leche o huevo.` });
    if (first.kind === 'run' && toMin(first.start) < 9 * 60) tips.push({ t: first.end, txt: 'Después del running: desayuno con carbohidrato y proteína (pan, avena o fruta + leche, huevo o queso).' });
    for (let i = 0; i < sessions.length - 1; i++) {
      const a = sessions[i], b = sessions[i + 1], gap = toMin(b.start) - toMin(a.end);
      if (gap < 60) tips.push({ t: a.end, txt: `Entre ${name(a)} y ${name(b)} (${gap} min): banana, jugo o bebida deportiva, y agua.` });
      else if (gap >= 120) tips.push({ t: addMin(b.start, -75), txt: `1–2 h antes del ${name(b)}: merienda con carbohidratos (pan, fruta, leche).` });
    }
    const last = sessions[sessions.length - 1];
    tips.push({ t: last.end, txt: `Después del ${name(last)}: proteína + carbohidrato (carne, pollo o huevo con arroz, papa o mandioca).` });
    fuelCard = `<section class="section"><div class="section-head"><h2 class="eyebrow">Combustible de hoy · ${fmtDur(sport.minutes)} de deporte</h2></div>
      <div class="card fuel">${tips.map((x) => `<div class="fuel-row"><span class="num">${esc(x.t)}</span><i></i><p>${esc(x.txt)}</p></div>`).join('')}</div></section>`;
  }

  el.innerHTML = `
    <header class="topbar">
      <div><div class="eyebrow">${esc(fmtLong(date))}</div><h1>${greeting()}${name}</h1></div>
      <a href="#/ajustes" aria-label="Ajustes" class="logo-btn">${LOGO(40)}</a>
    </header>
    <div class="stagger">
    ${banners.join('')}
    <section class="card hero-card">
      <div class="hero">
        ${ring(p.pct, { size: 124, stroke: 12, key: 'day', label: `<b>${countNum(p.pct, 'dayn')}<small style="font-size:16px">%</small></b>`, sub: 'del día' })}
        <div class="grow">
          <div class="eyebrow">PROJECT 5K · ${esc(theme)}</div>
          <div class="hero-stats">
            <div><b>${doneCount}</b><span>/${required} actividades</span></div>
            <div><b>${p.sleepMin != null ? fmtHM(p.sleepMin) : '—'}</b><span>sueño</span></div>
            ${showKcal ? `<div><b>${fmtK(tot.kcal)}</b><span>kcal</span></div>` : `<div><b>${p.mealsDone}</b><span>/5 comidas</span></div>`}
          </div>
          ${runStreak >= 2 ? `<div class="streak-pill">${icon('flame', 'flame')} ${runStreak} días corriendo</div>` : ''}
        </div>
      </div>
    </section>
    ${nowCard}
    <section>${readinessCard}</section>
    ${adviceCard}

    <section class="section">
      <div class="section-head"><h2 class="eyebrow">Plan de hoy</h2>
        <button class="link-btn" data-act="toggleAll">${showAll ? 'Solo actividades' : 'Día completo'}</button></div>
      ${p.blocks.length ? `<div class="blocks">${p.blocks.map(blockRow).join('')}</div><p class="xs faint" style="margin:6px 4px 0">Deslizá una actividad hacia la derecha para completarla.</p>` : `<div class="empty card">No hay bloques para hoy. <a class="link-btn" href="#/plan">Editar plan</a></div>`}
    </section>

    ${fuelCard}
    <section class="section">
      <div class="section-head"><h2 class="eyebrow">Energía e hidratación</h2><a class="link" href="#/comida">Detalle</a></div>
      ${energyCard}
    </section>

    <section class="section">
      <div class="section-head"><h2 class="eyebrow">Hábitos · ${habitsDone}/${dueHabits.length}</h2><a class="link" href="#/habitos">Todos</a></div>
      <div class="chips">${dueHabits.map(habitChip).join('') || '<span class="faint small">Sin hábitos fijos para hoy.</span>'}
        ${flexHabits.length ? `<button class="chip" data-act="toggleFlex" style="background:transparent;border-color:var(--line-2)">${showFlex ? 'Ocultar flexibles' : `+ ${flexHabits.length} flexibles de la semana`}</button>` : ''}</div>
      ${showFlex && flexHabits.length ? `<div class="chips" style="margin-top:8px">${flexHabits.map(habitChip).join('')}</div>` : ''}
    </section>

    <section class="section">
      <div class="section-head"><h2 class="eyebrow">Tareas pendientes</h2></div>
      <div class="list">
        ${tasks.map((t) => `<div class="task ${t.done ? 'done' : ''}"><button class="check ${t.done ? 'done' : ''}" data-act="task" data-id="${t.id}" data-key="task-${t.id}" data-state="${t.done ? 1 : 0}" aria-label="Completar">${icon('check')}</button><button class="tt" data-act="editTask" data-id="${t.id}" style="text-align:left">${esc(t.text)}${t.date < date && !t.done ? ' <span class="pill warn">Atrasada</span>' : ''}</button></div>`).join('')}
        <form class="addrow" data-form="task"><input name="text" placeholder="Agregar tarea para hoy…" enterkeyhint="done" autocomplete="off"><button class="btn sm primary">Agregar</button></form>
      </div>
    </section>

    ${reminders.length ? `<section class="section">
      <div class="section-head"><h2 class="eyebrow">Próximos recordatorios</h2><a class="link" href="#/recordatorios">Configurar</a></div>
      <div class="list">${reminders.map((r) => `<div class="li"><span class="ico">${icon('bell')}</span><div class="grow"><div class="title">${esc(r.title)}</div><div class="sub">${esc(r.body)}</div></div><span class="num muted">${esc(r.time)}</span></div>`).join('')}</div>
    </section>` : ''}

    <section class="section">
      <button class="card" data-act="note" style="width:100%;text-align:left;display:block">
        <div class="eyebrow">Nota del día</div>
        <p class="${p.day.note ? '' : 'faint'}" style="margin-top:6px;font-size:15px">${p.day.note ? esc(p.day.note) : 'Escribí cómo fue tu día…'}</p>
      </button>
    </section>
    </div>
    <p class="center xs faint" style="margin-top:22px;letter-spacing:.14em">BUILD YOURSELF, EVERY DAY.</p>
  `;

  const blockById = (id) => p.blocks.find((b) => b.id === id);

  async function complete(b, originEl) {
    if (!b || DONE(p.day.statuses[b.id]?.s)) return;
    const r = originEl?.getBoundingClientRect();
    await setBlockStatus(date, b, 'done');
    if (r) celebrate({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 30, spread: 1.6 });
    const np = await dayProgress(date);
    if (np.pct >= 100 && p.pct < 100) setTimeout(() => celebrate({ count: 140 }), 350);
    bus.refresh();
    if (b.kind === 'bjj') toast('BJJ completado', { action: 'Detalles', onAction: () => openBjjForm() });
    else if (b.kind === 'run' || b.kind === 'walk') toast(`${b.title} completado`, { action: 'Registrar datos', onAction: () => openRunForm({ planSession: !!b.plan5k }) });
    else if (b.kind === 'calisthenics') toast('Marcada sin registrar series', { action: 'Abrir rutina', onAction: () => bus.go(`#/play/${b.routine || 'A'}`) });
    else if (b.kind === 'preseason') toast('Pretemporada completada', { action: 'Detalles', onAction: () => openPreseasonForm() });
    else if (SPORTS[b.kind]) toast(`${SPORTS[b.kind].label} completado`, { action: 'Detalles', onAction: () => openSportForm(b.kind) });
  }

  // Deslizar para completar
  el.querySelectorAll('.block.swipe').forEach((row) => {
    const fg = row.querySelector('.swipe-fg');
    let x0 = null, y0 = null, dx = 0, locked = null;
    row.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; locked = null; fg.style.transition = 'none'; }, { passive: true });
    row.addEventListener('touchmove', (e) => {
      if (x0 == null) return;
      const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
      if (locked == null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) locked = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
      if (locked !== 'x') return;
      dx = Math.max(0, Math.min(140, mx));
      fg.style.transform = `translateX(${dx}px)`;
      row.classList.toggle('armed', dx > 80);
    }, { passive: true });
    row.addEventListener('touchend', () => {
      fg.style.transition = ''; fg.style.transform = '';
      const go = dx > 80; row.classList.remove('armed'); x0 = null;
      if (go) complete(blockById(row.dataset.id), row.querySelector('.check'));
    });
  });

  el.querySelectorAll('[data-quick]').forEach((sc) => sc.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    sc.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    await saveRecovery(date, { [sc.dataset.quick]: Number(b.dataset.v) });
    const other = sc.dataset.quick === 'energy' ? 'fatigue' : 'energy';
    if (el.querySelector(`[data-quick=${other}] .on`)) bus.refresh();
  }));

  el.querySelector('[data-form=task]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = e.target.text.value.trim(); if (!text) return;
    await db.put('tasks', { id: uid(), text, date, done: false, at: Date.now() });
    bus.refresh();
  });

  bind(el, {
    check: async (btn) => {
      const b = blockById(btn.dataset.id);
      if (p.day.statuses[b.id]) { await setBlockStatus(date, b, null); bus.refresh(); return; }
      await complete(b, btn);
    },
    nowDone: (btn) => complete(blockById(btn.dataset.id), btn),
    status: (btn) => openStatusSheet(date, blockById(btn.dataset.id), p.day.statuses[btn.dataset.id]),
    toggleFlex: () => { sessionStorage.setItem('p5k:showFlex', showFlex ? '0' : '1'); bus.refresh(); },
    toggleAll: () => { sessionStorage.setItem('p5k:showAllBlocks', showAll ? '0' : '1'); bus.refresh(); },
    habit: async (btn) => {
      const h = habits.find((x) => x.id === btn.dataset.id);
      if (habitLinkedOn(h, ctx[date])) { toast('Se marcó solo al completar la actividad del plan.'); return; }
      const was = habitDoneOn(h, ctx[date]);
      await toggleHabit(date, h);
      if (!was) celebrateAt(btn, { count: 16 });
      bus.refresh();
    },
    task: async (btn) => {
      const t = tasksAll.find((x) => x.id === btn.dataset.id);
      t.done = !t.done; t.doneDate = t.done ? date : null;
      await db.put('tasks', t);
      if (t.done) celebrateAt(btn, { count: 16 });
      bus.refresh();
    },
    editTask: (btn) => openTaskForm(tasksAll.find((x) => x.id === btn.dataset.id)),
    meal: async (btn) => {
      const on = await toggleMealSlot(date, btn.dataset.slot);
      const nm = MEAL_SLOTS.find((m) => m.id === btn.dataset.slot).name;
      toast(on ? `${nm} registrada` : `${nm} desmarcada`, on && showKcal ? { action: 'Agregar alimentos', onAction: () => openFoodPicker(date, btn.dataset.slot) } : {});
    },
    addFood: () => openFoodPicker(date),
    'water+': () => addWater(1),
    'water-': () => addWater(-1),
    sleep: () => openSleepForm(),
    wellness: () => openWellnessForm(),
    note: () => import('../quicklog.js').then((m) => m.openNoteForm()),
    dismissInstall: () => { updateSettings((x) => { x.dismissInstall = true; }); bus.refresh(); },
  });
}

function openStatusSheet(date, b, st) {
  const opts = [['done', 'Completada', 'check'], ['skipped', 'No realizada', 'x'], ['postponed', 'Pospuesta', 'clock'], ['modified', 'Modificada', 'edit']];
  sheet({
    title: b.title,
    body: `<p class="small muted" style="margin:-4px 2px 14px">${b.tbd ? 'Hora a confirmar' : esc(b.start) + (b.end ? '–' + esc(b.end) : '')} · ${esc(KINDS[b.kind] || '')}</p>
      <div class="grid2">${opts.map(([k, l, ic]) => `<button class="btn ${st?.s === k ? 'primary' : ''}" data-s="${k}">${icon(ic)} ${l}</button>`).join('')}</div>
      <div data-extra style="margin-top:14px"></div>
      ${st ? `<button class="btn ghost block" data-clear style="margin-top:10px">Quitar estado</button>` : ''}`,
    onMount: (body, close) => {
      const extra = body.querySelector('[data-extra]');
      body.querySelectorAll('[data-s]').forEach((btn) => btn.onclick = async () => {
        const s = btn.dataset.s;
        if (s === 'done') { await setBlockStatus(date, b, 'done'); close(); celebrate({ count: 40 }); bus.refresh(); return; }
        if (s === 'skipped') {
          extra.innerHTML = `<label class="field"><span>¿Por qué? (opcional, ayuda al informe semanal)</span>
            <div class="chips" data-reasons>${['Cansancio', 'Poco tiempo', 'Trabajo', 'Lluvia o calor', 'Molestia física', 'Olvido'].map((r) => `<button type="button" class="chip" data-r="${r}">${r}</button>`).join('')}</div></label>
            <button class="btn primary block" data-ok>Guardar</button>`;
          let reason = '';
          extra.querySelectorAll('[data-r]').forEach((c) => c.onclick = () => { reason = c.dataset.r; extra.querySelectorAll('[data-r]').forEach((x) => x.classList.toggle('on', x === c)); });
          extra.querySelector('[data-ok]').onclick = async () => { await setBlockStatus(date, b, 'skipped', reason); close(); bus.refresh(); };
        }
        if (s === 'postponed') {
          extra.innerHTML = `<p class="small muted" style="margin-bottom:10px">Se crea una tarea para no olvidarla.</p>
            <div class="grid2"><button class="btn" data-when="${date}">Más tarde hoy</button><button class="btn" data-when="${addDays(date, 1)}">Mañana</button></div>`;
          extra.querySelectorAll('[data-when]').forEach((w) => w.onclick = async () => {
            await setBlockStatus(date, b, 'postponed', w.dataset.when === date ? 'Para más tarde' : 'Para mañana');
            await db.put('tasks', { id: uid(), text: `${b.title} (pospuesto)`, date: w.dataset.when, done: false, at: Date.now() });
            close(); bus.refresh(); toast('Pospuesta: quedó como tarea');
          });
        }
        if (s === 'modified') {
          extra.innerHTML = `<label class="field"><span>¿Qué hiciste en su lugar?</span><input name="note" value="${esc(st?.s === 'modified' ? st.note : '')}" placeholder="Ej.: caminata en vez de running"></label>
            <button class="btn primary block" data-ok>Guardar</button>`;
          extra.querySelector('[data-ok]').onclick = async () => { await setBlockStatus(date, b, 'modified', extra.querySelector('input').value.trim()); close(); bus.refresh(); };
          extra.querySelector('input').focus();
        }
      });
      body.querySelector('[data-clear]')?.addEventListener('click', async () => { await setBlockStatus(date, b, null); close(); bus.refresh(); });
    },
  });
}
