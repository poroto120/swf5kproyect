// MI SEMANA — agenda visual: cada día como una línea de 06 a 24 h con sus bloques,
// horas de deporte planificadas y carga estimada por día.
import { getConfig, settings } from '../store.js';
import { SPORTS, KINDS } from '../seed.js';
import { today, weekday, esc, toMin, nowMin, DAYS, DAYS_S, WEEK_ORDER, fmtDur } from '../util.js';
import { icon, topbarSm, sheet, countNum } from '../ui.js';

const H0 = 6 * 60, H1 = 24 * 60;
const SPORT_COLOR = { football: SPORTS.football.color, basketball: SPORTS.basketball.color, bjj: 'var(--c-acad)', run: 'var(--accent)', walk: 'var(--accent)', calisthenics: 'var(--c-personal)', mobility: 'var(--c-free)', preseason: SPORTS.football.color };
const RPE = { football: 7, basketball: 7, bjj: 7, run: 5, walk: 2, calisthenics: 5, mobility: 2, preseason: 7 };
const pct = (m) => ((Math.min(Math.max(m, H0), H1) - H0) / (H1 - H0)) * 100;

export async function render(el) {
  const plan = await getConfig('plan');
  const tw = weekday(today());
  const totals = {};
  const dayLoad = {};
  for (const wd of WEEK_ORDER) {
    dayLoad[wd] = 0;
    for (const b of plan[wd]?.blocks || []) {
      if (!RPE[b.kind] || !b.start || !b.end || b.optional) continue;
      const m = toMin(b.end) - toMin(b.start);
      const k = b.kind === 'preseason' ? 'football' : b.kind === 'walk' ? 'run' : b.kind;
      totals[k] = (totals[k] || 0) + m;
      dayLoad[wd] += m * RPE[b.kind];
    }
  }
  const sportTotal = Object.values(totals).reduce((a, b) => a + b, 0);
  const maxLoad = Math.max(...Object.values(dayLoad), 1);
  const sleepOf = (wd) => {
    const bed = plan[wd]?.blocks.find((b) => b.kind === 'sleep')?.start;
    const wake = plan[(wd + 1) % 7]?.blocks.find((b) => b.kind === 'wake')?.start;
    if (!bed || !wake) return null;
    let m = toMin(wake) - toMin(bed); if (m <= 0) m += 1440; return m;
  };
  const sleeps = WEEK_ORDER.map(sleepOf).filter((v) => v != null);
  const sleepAvg = sleeps.length ? sleeps.reduce((a, b) => a + b, 0) / sleeps.length : null;
  const now = nowMin();
  const labels = { football: 'Fútbol', basketball: 'Básquet', bjj: 'BJJ', run: 'Running', calisthenics: 'Calistenia', mobility: 'Movilidad' };

  el.innerHTML = `${topbarSm('Mi semana', '#/plan', `<a class="icon-btn" href="#/plan" aria-label="Editar plan">${icon('edit')}</a>`)}
    <div class="stagger">
    <div class="card hero-card">
      <div class="row between"><div><div class="eyebrow">Deporte planificado</div><div class="num" style="font-size:30px;font-weight:780;letter-spacing:-.03em">${countNum(Math.round(sportTotal / 6) / 10, 'wkh', 1)} <small style="font-size:15px;color:var(--fg-2)">h/semana</small></div></div>
        ${sleepAvg ? `<div style="text-align:right"><div class="eyebrow">Sueño planificado</div><div class="num" style="font-size:20px;font-weight:720">${fmtDur(sleepAvg)}</div></div>` : ''}</div>
      <div class="stackbar" style="margin-top:12px">${Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<i style="flex:${v};background:${SPORT_COLOR[k]}"></i>`).join('')}</div>
      <div class="legend">${Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span><i style="background:${SPORT_COLOR[k]}"></i>${labels[k] || KINDS[k]} ${String(Math.round(v / 6) / 10).replace('.', ',')} h</span>`).join('')}</div>
    </div>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Agenda · 06 a 24 h</h2></div>
      <div class="card gantt">
        <div class="g-axis"><span></span><div>${[6, 9, 12, 15, 18, 21, 24].map((h) => `<b style="left:${pct(h * 60)}%">${h}</b>`).join('')}</div><span></span></div>
        ${WEEK_ORDER.map((wd) => {
          const blocks = (plan[wd]?.blocks || []).filter((b) => b.start && b.kind !== 'wake' && b.kind !== 'sleep');
          return `<button class="g-row ${wd === tw ? 'today' : ''}" data-day="${wd}">
            <span class="g-day">${DAYS_S[wd]}</span>
            <div class="g-track">
              ${[9, 12, 15, 18, 21].map((h) => `<i class="g-grid" style="left:${pct(h * 60)}%"></i>`).join('')}
              ${blocks.map((b) => {
                const s = toMin(b.start), e = b.end ? toMin(b.end) : s + 20;
                const c = SPORT_COLOR[b.kind];
                return `<i class="g-seg ${c ? 'sport' : ''} cat-${b.cat}" style="left:${pct(s)}%;width:${Math.max(0.8, pct(e) - pct(s))}%;${c ? `background:${c}` : ''}" title="${esc(b.start)} ${esc(b.title)}"></i>`;
              }).join('')}
              ${wd === tw && now >= H0 ? `<i class="g-now" style="left:${pct(now)}%"></i>` : ''}
            </div>
            <span class="g-load"><i style="height:${Math.round((dayLoad[wd] / maxLoad) * 100)}%"></i></span>
          </button>`;
        }).join('')}
        <div class="legend" style="margin-top:10px">${Object.keys(totals).map((k) => `<span><i style="background:${SPORT_COLOR[k]}"></i>${labels[k] || KINDS[k]}</span>`).join('')}<span><i class="mute"></i>Otras actividades</span></div>
        <p class="xs faint" style="margin-top:6px">La barrita de la derecha es la carga estimada del día. Tocá un día para ver el detalle.</p>
      </div>
    </section>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Días más exigentes</h2></div>
      <div class="list">${WEEK_ORDER.slice().sort((a, b) => dayLoad[b] - dayLoad[a]).slice(0, 3).filter((wd) => dayLoad[wd] > 0).map((wd) => {
        const sports = (plan[wd]?.blocks || []).filter((b) => RPE[b.kind] && b.start && b.end && !b.optional && b.kind !== 'mobility');
        const mins = sports.reduce((a, b) => a + toMin(b.end) - toMin(b.start), 0);
        return `<div class="li"><span class="ico">${icon('bolt')}</span><div class="grow"><div class="title">${DAYS[wd]}</div><div class="sub">${sports.map((b) => esc(b.title.split(' ·')[0])).join(' + ')} · ${fmtDur(mins)}</div></div></div>`;
      }).join('')}</div>
      <p class="xs faint" style="margin:8px 4px">En esos días priorizá dormir 8 h o más, la colación entre sesiones y el agua. Si llegás muy cansado, la app te va a sugerir bajar la intensidad.</p>
    </section>
    </div>`;

  el.querySelectorAll('[data-day]').forEach((r) => r.onclick = () => {
    const wd = Number(r.dataset.day);
    const blocks = plan[wd]?.blocks || [];
    sheet({
      title: DAYS[wd],
      body: `<div class="eyebrow" style="margin-bottom:8px">${esc(plan[wd]?.theme || '')}</div>
        <div class="wn-day">${blocks.map((b) => `<div class="wn-b cat-${b.cat} ${b.track ? 'tr' : ''}"><span class="num">${b.tbd ? '—' : esc(b.start)}</span><span class="dot"></span><span class="grow">${esc(b.title)}</span>${b.end ? `<span class="faint xs num">${esc(b.end)}</span>` : ''}</div>`).join('')}</div>
        <a class="btn block" href="#/plan" style="margin-top:14px">${icon('edit')} Editar en Plan semanal</a>`,
    });
  });
  void settings;
}
