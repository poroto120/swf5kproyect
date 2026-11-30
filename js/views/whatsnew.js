// NOVEDADES v3 — rutina de verano (fútbol, básquet y BJJ a la mañana), análisis del running
// y ajustes según tu historial. Todo se aplica solo si lo aprobás.
import { updateSettings, planVersion, previewPlan, applyPlan } from '../store.js';
import { analyzeHistory, applyCoach } from '../coach.js';
import { PLAN_VERSION } from '../seed.js';
import { DAYS_L, WEEK_ORDER, weekday, today, esc, toMin } from '../util.js';
import { icon, toast, celebrate, LOGO } from '../ui.js';
import { bus } from '../bus.js';

const NEWS = [
  ['cal', 'Tu rutina de verano', 'Fútbol martes a viernes 8 a 10, BJJ miércoles, jueves y viernes 10:30 a 11:30 y básquet lunes, miércoles y viernes 15:30 a 18. Sin trabajo hasta la pasantía.'],
  ['ball', 'Fútbol y básquet con estadísticas', 'Registrá en segundos el tipo de sesión, el esfuerzo, goles y asistencias, puntos y rebotes. Todo suma a tu carga semanal.'],
  ['run', 'Running con criterio', 'Dos salidas por semana, lunes y sábado, y la tarjeta “¿Corro hoy?”, que decide según tu carga y cómo dormiste. Si ya corrés 5 km, arranca la fase 2: 5K más rápido.'],
  ['layers', 'Mi semana', 'Tu agenda de 6 a 24 h en una sola pantalla, con las horas de cada deporte y los días más exigentes.'],
  ['drop', 'Agua y combustible según el deporte', 'El objetivo de agua sube con los minutos de deporte del día. En los días de doble o triple turno, te dice qué comer entre sesiones.'],
  ['star', 'Mapa de constancia', '12 semanas de un vistazo en Progreso → Semana.'],
  ['work', 'Cuenta regresiva a la pasantía', 'Las últimas 3 semanas antes de la pasantía, la app te avisa. Podés volver a tu rutina con trabajo desde Plan semanal.'],
];

let tab = null;

export async function render(el) {
  document.body.classList.add('no-nav');
  const [pv, preview, coach] = await Promise.all([planVersion(), previewPlan(), analyzeHistory()]);
  const applied = pv >= PLAN_VERSION;
  if (tab == null) tab = weekday(today());
  const day = preview.plan[tab];
  const sel = new Set(coach.proposals.filter((p) => p.on).map((p) => p.id));

  // Horas de deporte de la rutina nueva (para explicar el running)
  const mins = { football: 0, basketball: 0, bjj: 0, run: 0, calisthenics: 0 };
  for (const wd of WEEK_ORDER) for (const b of preview.plan[wd].blocks) if (b.kind in mins && b.end && !b.optional) mins[b.kind] += toMin(b.end) - toMin(b.start);
  const h = (m) => String(Math.round(m / 6) / 10).replace('.', ',');
  const teamH = h(mins.football + mins.basketball + mins.bjj);

  el.innerHTML = `<div class="wn">
    <button class="icon-btn wn-close" data-a="later" aria-label="Cerrar">${icon('x')}</button>
    <header class="wn-hero">
      <div class="wn-logo">${LOGO(76)}</div>
      <div class="eyebrow" style="margin-top:18px">PROJECT 5K</div>
      <h1>Versión <span class="grad">3</span></h1>
      <p class="muted">Verano a full: fútbol, básquet y BJJ. La pasantía arranca a mitad de enero.</p>
    </header>

    <section class="stagger">${NEWS.map(([ic, t, d]) => `<div class="wn-item"><span class="bi">${icon(ic)}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</section>

    <section class="section">
      <div class="section-head"><h2 class="eyebrow">Mi análisis del running</h2></div>
      <div class="card wn-run">
        <div class="wn-hours">
          <div><b class="num">${h(mins.football)}</b><span>h fútbol</span></div>
          <div><b class="num">${h(mins.basketball)}</b><span>h básquet</span></div>
          <div><b class="num">${h(mins.bjj)}</b><span>h BJJ</span></div>
          <div class="hl"><b class="num">${h(mins.run)}</b><span>h running</span></div>
        </div>
        <p class="small" style="margin-top:12px">Con <b>${teamH} h por semana</b> de fútbol, básquet y BJJ ya hacés muchísimo trabajo de piernas, sprints y cambios de ritmo. Correr todos los días sumaría impacto en rodillas, tobillos y tendones sin mejorar tu 5K, y le quitaría energía a lo que más te importa rendir.</p>
        <p class="small" style="margin-top:8px"><b>La propuesta:</b> 2 salidas por semana en los días sin fútbol. <b>Lunes</b>, después del domingo de descanso y lejos del básquet de la tarde; <b>sábado</b>, rodaje suave. El domingo es descanso total.</p>
        <p class="small" style="margin-top:8px">Cada día la tarjeta <b>“¿Corro hoy?”</b> mira tu carga y tu sueño: si llegás cargado, te baja a trote suave o caminata. En los días de fútbol y básquet, te dice que no corras.</p>
      </div>
    </section>

    ${coach.facts.length || coach.proposals.length ? `<section class="section">
      <div class="section-head"><h2 class="eyebrow">Lo que muestran tus datos</h2></div>
      <div class="stagger">${coach.facts.map((f) => `<div class="wn-fact"><span class="bi">${icon(f.icon)}</span><div><b>${esc(f.title)}</b><p>${esc(f.text)}</p></div></div>`).join('')}</div>
      ${coach.proposals.length ? `<div class="section-head" style="margin-top:16px"><h2 class="eyebrow">Ajustes propuestos · elegí cuáles</h2></div>
        <div class="list">${coach.proposals.map((p) => `<label class="li"><input type="checkbox" class="switch" data-p="${p.id}" checked><div class="grow"><div class="title" style="font-size:14.5px">${esc(p.title)}</div><div class="sub">${esc(p.detail)}</div></div></label>`).join('')}</div>` : ''}
    </section>` : ''}

    <section class="section">
      <div class="section-head"><h2 class="eyebrow">${applied ? 'Tu rutina actual (v3)' : 'Tu rutina nueva'}</h2><a class="link" href="#/semana">Ver semana</a></div>
      <div class="seg" style="margin-bottom:10px">${WEEK_ORDER.map((d) => `<button data-day="${d}" class="${d === tab ? 'on' : ''}">${DAYS_L[d]}</button>`).join('')}</div>
      <div class="card"><div class="eyebrow">${esc(day.theme)}</div>
        <div class="wn-day">${day.blocks.map((b) => `<div class="wn-b cat-${b.cat} ${b.track ? 'tr' : ''}"><span class="num">${esc(b.start)}</span><span class="dot"></span><span class="grow">${esc(b.title)}</span>${b.end ? `<span class="faint xs num">${esc(b.end)}</span>` : ''}</div>`).join('')}</div>
      </div>
      <p class="xs faint" style="margin:8px 4px">Sábado y domingo quedan libres salvo el running del sábado, la calistenia y la movilidad. Todo se puede editar en Plan semanal.</p>
    </section>

    ${!applied && preview.habitChanges.length ? `<section class="section"><div class="section-head"><h2 class="eyebrow">Cambios en tus hábitos</h2></div>
      <div class="card">${preview.habitChanges.map((c) => `<p class="small" style="margin:5px 0">• ${esc(c)}</p>`).join('')}</div></section>` : ''}

    <div class="wn-actions">
      ${applied ? `${coach.proposals.length ? `<button class="btn primary lg block" data-a="coach">${icon('check')} Aplicar ajustes elegidos</button>` : ''}<button class="btn lg block" data-a="later">Ir a Hoy</button>`
        : `<button class="btn primary lg block" data-a="apply">${icon('sparkle')} Aplicar rutina de verano${coach.proposals.length ? ' y ajustes' : ''}</button>
           <button class="btn ghost block" data-a="later">Ahora no</button>
           <p class="xs faint center" style="margin-top:6px">Tu historial no se toca. La rutina anterior queda guardada: la recuperás desde Plan semanal cuando empiece la pasantía.</p>`}
    </div>
  </div>`;

  el.querySelectorAll('[data-p]').forEach((c) => c.onchange = () => { if (c.checked) sel.add(c.dataset.p); else sel.delete(c.dataset.p); });
  el.onclick = async (e) => {
    const d = e.target.closest('[data-day]');
    if (d) { tab = Number(d.dataset.day); bus.refresh(); return; }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'later') { updateSettings((s) => { s.seenV2 = true; s.seenV3 = true; }); bus.go('#/hoy'); return; }
    if (a === 'apply' || a === 'coach') {
      e.target.closest('button').disabled = true;
      if (a === 'apply') await applyPlan();
      for (const p of coach.proposals.filter((x) => sel.has(x.id))) await applyCoach(p);
      celebrate({ count: 160 });
      toast(a === 'apply' ? '¡Rutina de verano aplicada!' : 'Ajustes aplicados');
      setTimeout(() => bus.go('#/hoy'), 900);
    }
  };
  return () => { el.onclick = null; document.body.classList.remove('no-nav'); };
}
