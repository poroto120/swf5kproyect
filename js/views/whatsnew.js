// NOVEDADES v2 — qué cambió, la rutina nueva y los ajustes según tu historial.
// Todo se aplica solo si lo aprobás.
import { updateSettings, planVersion, previewPlanV2, applyPlanV2 } from '../store.js';
import { analyzeHistory, applyCoach } from '../coach.js';
import { DAYS_L, WEEK_ORDER, weekday, today, esc } from '../util.js';
import { icon, toast, celebrate, LOGO } from '../ui.js';
import { bus } from '../bus.js';

const NEWS = [
  ['cal', 'Tu rutina nueva', 'Trabajo L–V 8 a 16, running todos los días 6 a 7, BJJ lunes, miércoles y viernes 17 a 18, y calistenia martes, jueves y sábado.'],
  ['food', 'Calorías y proteína', 'Registrá en un toque con recientes y buscador. Una referencia para comer lo suficiente para rendir y crecer, sin restricciones.'],
  ['dumbbell', '7 rutinas y 17 ejercicios nuevos', 'Piernas y potencia, Express, prevención para fútbol, cardio y movilidad. Además podés crear tus propias rutinas.'],
  ['ball', 'Pretemporada de fútbol', 'Cargá los días y el horario cuando los sepas; mientras tanto queda “hora a confirmar”.'],
  ['gauge', 'Carga y readiness', 'Cuánto entrenás por semana y cómo llegás hoy, para no pasarte de rosca.'],
  ['bolt', 'Más rápido y más vivo', 'Tarjeta “Ahora”, deslizar para completar, confeti y gráficas animadas.'],
];

let tab = null;

export async function render(el) {
  document.body.classList.add('no-nav');
  const [pv, preview, coach] = await Promise.all([planVersion(), previewPlanV2(), analyzeHistory()]);
  const applied = pv >= 2;
  if (tab == null) tab = weekday(today());
  const day = preview.plan[tab];
  const sel = new Set(coach.proposals.filter((p) => p.on).map((p) => p.id));

  el.innerHTML = `<div class="wn">
    <button class="icon-btn wn-close" data-a="later" aria-label="Cerrar">${icon('x')}</button>
    <header class="wn-hero">
      <div class="wn-logo">${LOGO(76)}</div>
      <div class="eyebrow" style="margin-top:18px">PROJECT 5K</div>
      <h1>Versión <span class="grad">2</span></h1>
      <p class="muted">Nueva temporada: trabajo, running diario, BJJ y pretemporada.</p>
    </header>

    <section class="stagger">${NEWS.map(([ic, t, d]) => `<div class="wn-item"><span class="bi">${icon(ic)}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</section>

    ${coach.facts.length || coach.proposals.length ? `<section class="section">
      <div class="section-head"><h2 class="eyebrow">Lo que muestran tus datos</h2></div>
      <div class="stagger">${coach.facts.map((f) => `<div class="wn-fact"><span class="bi">${icon(f.icon)}</span><div><b>${esc(f.title)}</b><p>${esc(f.text)}</p></div></div>`).join('')}</div>
      ${coach.proposals.length ? `<div class="section-head" style="margin-top:16px"><h2 class="eyebrow">Ajustes propuestos · elegí cuáles</h2></div>
        <div class="list">${coach.proposals.map((p) => `<label class="li"><input type="checkbox" class="switch" data-p="${p.id}" checked><div class="grow"><div class="title" style="font-size:14.5px">${esc(p.title)}</div><div class="sub">${esc(p.detail)}</div></div></label>`).join('')}</div>` : ''}
    </section>` : ''}

    <section class="section">
      <div class="section-head"><h2 class="eyebrow">${applied ? 'Tu rutina actual (v2)' : 'Tu rutina nueva'}</h2></div>
      <div class="seg" style="margin-bottom:10px">${WEEK_ORDER.map((d) => `<button data-day="${d}" class="${d === tab ? 'on' : ''}">${DAYS_L[d]}</button>`).join('')}</div>
      <div class="card"><div class="eyebrow">${esc(day.theme)}</div>
        <div class="wn-day">${day.blocks.map((b) => `<div class="wn-b cat-${b.cat} ${b.track ? 'tr' : ''}"><span class="num">${esc(b.start)}</span><span class="dot"></span><span class="grow">${esc(b.title)}</span>${b.end ? `<span class="faint xs num">${esc(b.end)}</span>` : ''}</div>`).join('')}</div>
      </div>
      <p class="xs faint" style="margin:8px 4px">La pretemporada se agrega cuando cargues días y horario (Entrenar → Pretemporada). Todo se puede editar en Plan semanal.</p>
    </section>

    ${!applied && preview.habitChanges.length ? `<section class="section"><div class="section-head"><h2 class="eyebrow">Cambios en tus hábitos</h2></div>
      <div class="card">${preview.habitChanges.map((c) => `<p class="small" style="margin:5px 0">• ${esc(c)}</p>`).join('')}</div></section>` : ''}

    <div class="wn-actions">
      ${applied ? `${coach.proposals.length ? `<button class="btn primary lg block" data-a="coach">${icon('check')} Aplicar ajustes elegidos</button>` : ''}<button class="btn lg block" data-a="later">Ir a Hoy</button>`
        : `<button class="btn primary lg block" data-a="apply">${icon('sparkle')} Aplicar nueva rutina${coach.proposals.length ? ' y ajustes' : ''}</button>
           <button class="btn ghost block" data-a="later">Ahora no</button>
           <p class="xs faint center" style="margin-top:6px">Tu historial no se toca. Podés volver a la rutina anterior desde Plan semanal.</p>`}
    </div>
  </div>`;

  el.querySelectorAll('[data-p]').forEach((c) => c.onchange = () => { if (c.checked) sel.add(c.dataset.p); else sel.delete(c.dataset.p); });
  el.onclick = async (e) => {
    const d = e.target.closest('[data-day]');
    if (d) { tab = Number(d.dataset.day); bus.refresh(); return; }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'later') { updateSettings((s) => { s.seenV2 = true; }); bus.go('#/hoy'); return; }
    if (a === 'apply' || a === 'coach') {
      e.target.closest('button').disabled = true;
      if (a === 'apply') await applyPlanV2();
      for (const p of coach.proposals.filter((x) => sel.has(x.id))) await applyCoach(p);
      celebrate({ count: 160 });
      toast(a === 'apply' ? '¡Rutina v2 aplicada!' : 'Ajustes aplicados');
      setTimeout(() => bus.go('#/hoy'), 900);
    }
  };
  return () => { el.onclick = null; document.body.classList.remove('no-nav'); };
}
