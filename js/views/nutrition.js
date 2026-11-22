// ALIMENTACIÓN — comidas por franja, calorías y proteína aproximadas, hidratación e ideas.
// El foco es comer suficiente para rendir y crecer: no hay déficits ni alertas por "pasarse".
import * as db from '../db.js';
import { settings, updateSettings, getDay, getConfig, setConfig, foodsOn, foodTotals, nutritionTargets, addFood, recentFoods } from '../store.js';
import { MEAL_SLOTS, MEAL_IDEAS, NUTRITION_TIPS } from '../seed.js';
import { FOOD_DB, FOOD_CATS, ACTIVITY, searchFoods } from '../foods.js';
import { barChart } from '../charts.js';
import { today, addDays, esc, fmtLong, DAYS_L, weekday, uid, parseDec, nowMin } from '../util.js';
import { icon, bind, topbarSm, sheet, toast, ring, countNum, celebrateAt, confirmDialog } from '../ui.js';
import { bus } from '../bus.js';
import { openMealForm, toggleMealSlot, addWater, slotForNow } from '../quicklog.js';

let curDate = null;
const urls = [];
const fmtK = (v) => Math.round(v).toLocaleString('es-PY');
const fmtQ = (q) => (q === 1 ? '' : `×${String(q).replace('.', ',')} `);

export async function render(el) {
  if (!curDate) curDate = today();
  const date = curDate;
  const s = settings();
  const show = s.nutrition.show;
  const [meals, day, foods, targets] = await Promise.all([db.range('meals', date, date, 'date'), getDay(date), foodsOn(date), nutritionTargets()]);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const [wFoods, wMeals, wDays] = await Promise.all([db.range('foodlog', week[0], week[6], 'date'), db.range('meals', week[0], week[6], 'date'), db.range('days', week[0], week[6])]);
  urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
  const photos = {};
  for (const m of meals) if (m.photoId) { const p = await db.get('photos', m.photoId); if (p?.blob) { const u = URL.createObjectURL(p.blob); urls.push(u); photos[m.id] = u; } }
  const done = meals.filter((m) => m.done).length;
  const water = day.water || 0;
  const tot = foodTotals(foods);
  const kcalPct = targets.kcal ? Math.min(100, Math.round((tot.kcal / targets.kcal) * 100)) : 0;
  const late = date < today() || nowMin() >= 19 * 60;
  let fuelNote = '';
  if (show && targets.kcal && foods.length) {
    if (tot.kcal >= targets.kcal * 0.95) fuelNote = '<span class="pill ok">Energía del día cubierta</span>';
    else if (late && done >= 3 && tot.kcal < targets.kcal * 0.6) fuelNote = '<p class="small" style="color:var(--warn);margin-top:8px">Vas bastante por debajo de lo que necesitás para entrenar y crecer. Sumá una comida o una colación (pan, leche, fruta, maní).</p>';
  }

  el.innerHTML = `${topbarSm('Alimentación', '#/mas', `<button class="icon-btn" data-act="settings" aria-label="Ajustes de calorías">${icon('gear')}</button>`)}
    <div class="date-nav card" style="padding:8px">
      <button class="icon-btn" data-act="prev" aria-label="Día anterior">${icon('back')}</button>
      <div class="lbl">${date === today() ? 'Hoy' : esc(fmtLong(date))}</div>
      <button class="icon-btn" data-act="next" aria-label="Día siguiente" ${date >= today() ? 'disabled style="opacity:.3"' : ''}>${icon('chev')}</button>
    </div>
    <div class="stagger">
    ${show ? `<section class="card hero-card food-hero" style="margin-top:10px">
      <div class="hero">
        ${ring(kcalPct, { size: 128, stroke: 12, key: 'nkcal', color: 'var(--c-food)', label: `<b style="font-size:26px">${countNum(Math.round(tot.kcal), 'nkcaln')}</b>`, sub: 'kcal' })}
        <div class="grow">
          <div class="eyebrow">Energía del día</div>
          <div style="margin-top:6px;font-size:15px"><span class="muted">Referencia</span> <b>≈${targets.kcal ? fmtK(targets.kcal) : '—'}</b> <span class="muted">kcal</span></div>
          <div style="margin-top:8px;font-size:15px"><b>${countNum(Math.round(tot.prot), 'nprot')} g</b> <span class="muted">proteína</span></div>
          <div class="bar"><i style="width:${targets.protein ? Math.min(100, (tot.prot / targets.protein.min) * 100) : 0}%;background:var(--c-sport)"></i></div>
          <div class="xs faint" style="margin-top:4px">${targets.protein ? `Referencia ${targets.protein.min}–${targets.protein.max} g` : 'Cargá tu peso para la referencia'}</div>
        </div>
      </div>
      ${fuelNote}
      ${!targets.kcal ? '<p class="xs faint" style="margin-top:8px">Completá edad, altura y peso en Ajustes para ver tu referencia.</p>' : ''}
    </section>
    <button class="btn primary block lg" data-act="pick" style="margin-top:10px">${icon('plus')} Agregar alimento</button>` : ''}

    <div class="grid2" style="margin-top:10px">
      <div class="stat"><div class="label">${icon('food')} Comidas</div><div class="value">${done}<small>/ 5</small></div><div class="bar"><i style="width:${done * 20}%;background:var(--c-food)"></i></div></div>
      <div class="stat"><div class="label">${icon('drop')} Agua</div><div class="value">${water}<small>/ ${s.goals.water}</small></div><div class="bar"><i style="width:${Math.min(water / s.goals.water, 1) * 100}%;background:var(--info)"></i></div></div>
    </div>
    <div class="row" style="margin-top:10px"><button class="btn grow" data-act="w-">${icon('minus')} Vaso</button><button class="btn grow" data-act="w+" style="color:var(--info)">${icon('plus')} Vaso de agua</button></div>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Comidas del día</h2></div>
      ${MEAL_SLOTS.map((slot) => {
        const m = meals.find((x) => x.slot === slot.id);
        const items = foods.filter((f) => f.slot === slot.id);
        const st = foodTotals(items);
        return `<div class="meal-card ${m?.done ? 'on' : ''}">
          <div class="row">
            <button class="check ${m?.done ? 'done meal-check' : ''}" data-act="toggle" data-slot="${slot.id}" data-key="nmeal-${slot.id}" data-state="${m?.done ? 1 : 0}" aria-label="Marcar ${slot.name}">${icon('check')}</button>
            <button class="grow" data-act="open" data-slot="${slot.id}" style="text-align:left;min-width:0">
              <div class="title" style="font-weight:620">${slot.name} ${m?.time ? `<span class="faint xs num">${esc(m.time)}</span>` : ''}</div>
              <div class="sub small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m?.foods ? esc(m.foods) : items.length ? `${items.length} ${items.length === 1 ? 'alimento' : 'alimentos'}` : m?.done ? 'Realizada' : 'Sin registrar'}</div>
            </button>
            ${show && items.length ? `<b class="num" style="font-size:15px">${fmtK(st.kcal)}<small class="muted" style="font-size:11px"> kcal</small></b>` : ''}
            ${photos[m?.id] ? `<img class="photo-thumb" src="${photos[m.id]}" alt="" style="width:40px;height:40px">` : ''}
            ${show ? `<button class="icon-btn" data-act="pick" data-slot="${slot.id}" aria-label="Agregar a ${slot.name}">${icon('plus')}</button>` : ''}
          </div>
          ${items.length ? `<div class="food-items">${items.map((f) => `<button class="food-item" data-act="item" data-id="${f.id}"><span class="grow">${fmtQ(f.qty)}${esc(f.name)} <span class="faint xs">${esc(f.portion || '')}</span></span><span class="num small">${fmtK(f.kcal * f.qty)} kcal · ${Math.round(f.prot * f.qty)} g</span></button>`).join('')}</div>` : ''}
        </div>`;
      }).join('')}
      ${show ? '<p class="xs faint" style="margin:8px 4px">Valores aproximados por porción típica. Los marcados con * son estimaciones caseras: ajustalos tocando el alimento.</p>' : ''}
    </section>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Últimos 7 días</h2></div>
      <div class="card">
        ${show ? `${barChart({ bars: week.map((d) => ({ label: DAYS_L[weekday(d)], v: Math.round(foodTotals(wFoods.filter((f) => f.date === d)).kcal), cls: 'food' })), goal: targets.kcal || undefined, yFmt: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1).replace('.', ',')}k` : `${Math.round(v)}`), empty: 'Registrá alimentos para ver tus calorías.' })}
        <div class="legend"><span><i style="background:var(--c-food)"></i>kcal registradas</span><span><i class="soft"></i>Referencia</span></div><div class="divider"></div>` :
        `${barChart({ bars: week.map((d) => ({ label: DAYS_L[weekday(d)], v: wMeals.filter((m) => m.date === d && m.done).length })), max: 5, goal: 5, showValues: true, yFmt: (v) => `${Math.round(v)}`, empty: 'Sin comidas registradas esta semana.' })}<div class="divider"></div>`}
        ${barChart({ bars: week.map((d) => ({ label: DAYS_L[weekday(d)], v: wDays.find((x) => x.date === d)?.water || 0, cls: 'alt' })), goal: s.goals.water, showValues: true, height: 110, yFmt: (v) => `${Math.round(v)}`, empty: 'Sin registros de agua.' })}
        <div class="legend"><span><i class="alt"></i>Vasos de agua</span></div>
      </div>
    </section>

    <section class="section"><div class="section-head"><h2 class="eyebrow">Ideas equilibradas y prácticas</h2></div>
      ${MEAL_SLOTS.map((slot) => `<details class="acc"><summary>${slot.name}</summary><div><ul class="tech">${MEAL_IDEAS[slot.id].map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div></details>`).join('')}
    </section>
    <section class="section"><div class="card"><div class="eyebrow" style="margin-bottom:6px">Para rendir y crecer</div>${NUTRITION_TIPS.map((t) => `<p class="small" style="margin-top:7px;color:var(--fg-2)">${esc(t)}</p>`).join('')}</div></section>
    </div>`;

  bind(el, {
    prev: () => { curDate = addDays(curDate, -1); bus.refresh(); },
    next: () => { if (curDate < today()) { curDate = addDays(curDate, 1); bus.refresh(); } },
    toggle: (b) => toggleMealSlot(date, b.dataset.slot),
    open: (b) => openMealForm(date, b.dataset.slot),
    pick: (b) => openFoodPicker(date, b.dataset.slot),
    item: (b) => editFoodItem(foods.find((f) => f.id === b.dataset.id)),
    settings: () => openNutritionSettings(),
    'w+': () => addWater(1, date),
    'w-': () => addWater(-1, date),
  });
  return () => { urls.splice(0).forEach((u) => URL.revokeObjectURL(u)); };
}
export const resetDate = () => { curDate = null; };

// ---------------------------------------------------------------------------
// Selector de alimentos: buscar, recientes y mis alimentos. Un toque = agregado.
// ---------------------------------------------------------------------------
export async function openFoodPicker(date = today(), slot = null) {
  let cur = slot || slotForNow();
  let tab = 'recent', q = '', cat = '';
  const [recents, myfoods] = await Promise.all([recentFoods(12), getConfig('myfoods')]);
  if (!recents.length) tab = 'all';
  let added = foodTotals((await foodsOn(date)).filter((f) => f.slot === cur));
  const all = () => [...myfoods.map((f) => ({ ...f, cat: 'Mis alimentos' })), ...FOOD_DB];

  sheet({
    title: 'Agregar alimento',
    body: `<div class="chips" data-slots style="margin-bottom:10px">${MEAL_SLOTS.map((m) => `<button type="button" class="chip ${m.id === cur ? 'on' : ''}" data-slot="${m.id}">${m.name}</button>`).join('')}</div>
      <div class="search"><span>${icon('search')}</span><input type="search" placeholder="Buscar: arroz, huevo, chipa…" data-q autocomplete="off" enterkeyhint="search"></div>
      <div class="seg" style="margin:10px 0" data-tabs>
        <button type="button" data-tab="recent" class="${tab === 'recent' ? 'on' : ''}">Recientes</button>
        <button type="button" data-tab="all" class="${tab === 'all' ? 'on' : ''}">Todos</button>
        <button type="button" data-tab="mine" class="${tab === 'mine' ? 'on' : ''}">Mis alimentos</button>
      </div>
      <div class="chips cats ${tab === 'all' ? '' : 'hidden'}" data-cats style="margin-bottom:10px">${FOOD_CATS.map((c) => `<button type="button" class="chip" data-cat="${c}">${c}</button>`).join('')}</div>
      <div class="list food-list" data-list></div>
      <button class="btn block" data-custom style="margin-top:10px">${icon('plus')} Otro alimento (cargar valores)</button>
      <div class="picker-total" data-total></div>`,
    onMount: (b, close) => {
      const list = b.querySelector('[data-list]');
      const totalEl = b.querySelector('[data-total]');
      const showTotal = () => { totalEl.innerHTML = added.kcal ? `<span>${MEAL_SLOTS.find((m) => m.id === cur).name}</span><b>${fmtK(added.kcal)} kcal · ${Math.round(added.prot)} g prot.</b><button class="btn sm primary" data-close-ok>Listo</button>` : ''; totalEl.querySelector('[data-close-ok]')?.addEventListener('click', () => close()); };
      const row = (f) => `<button class="li food-row" data-food="${esc(f.id || f.name)}"><div class="grow"><div class="title">${esc(f.name)}${f.est ? ' <span class="faint">*</span>' : ''}</div><div class="sub">${esc(f.portion || '')}</div></div><div class="num kcal">${fmtK(f.kcal)}<small> kcal</small><div class="xs faint">${Math.round(f.prot)} g prot.</div></div><span class="add-dot">${icon('plus')}</span></button>`;
      let shown = [];
      const draw = () => {
        let src = tab === 'recent' ? recents : tab === 'mine' ? myfoods : all();
        if (q) src = searchFoods(q, all());
        else if (tab === 'all' && cat) src = src.filter((f) => f.cat === cat);
        shown = src.slice(0, 80);
        list.innerHTML = shown.length ? shown.map(row).join('') : `<div class="empty">${tab === 'mine' && !q ? 'Todavía no guardaste alimentos propios. Usá “Otro alimento”.' : 'Sin resultados. Probá con otra palabra o cargá “Otro alimento”.'}</div>`;
        b.querySelector('[data-cats]').classList.toggle('hidden', tab !== 'all' || !!q);
      };
      draw(); showTotal();
      b.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; draw(); });
      b.querySelector('[data-tabs]').addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (!t) return; tab = t.dataset.tab; b.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === t)); draw(); });
      b.querySelector('[data-cats]').addEventListener('click', (e) => { const c = e.target.closest('[data-cat]'); if (!c) return; cat = cat === c.dataset.cat ? '' : c.dataset.cat; b.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('on', x.dataset.cat === cat)); draw(); });
      b.querySelector('[data-slots]').addEventListener('click', async (e) => {
        const c = e.target.closest('[data-slot]'); if (!c) return; cur = c.dataset.slot;
        b.querySelectorAll('[data-slot]').forEach((x) => x.classList.toggle('on', x === c));
        added = foodTotals((await foodsOn(date)).filter((f) => f.slot === cur)); showTotal();
      });
      list.addEventListener('click', async (e) => {
        const r = e.target.closest('[data-food]'); if (!r) return;
        const f = shown.find((x) => (x.id || x.name) === r.dataset.food); if (!f) return;
        const rec = await addFood(date, cur, f, 1);
        added = { kcal: added.kcal + rec.kcal, prot: added.prot + rec.prot };
        r.classList.remove('flash'); r.getBoundingClientRect(); r.classList.add('flash');
        celebrateAt(r.querySelector('.add-dot'), { count: 10 });
        showTotal();
        toast(`${f.name} · ${fmtK(f.kcal)} kcal`, { action: 'Deshacer', onAction: async () => { await db.del('foodlog', rec.id); added = { kcal: added.kcal - rec.kcal, prot: added.prot - rec.prot }; showTotal(); bus.refresh(); } });
        bus.refresh();
      });
      b.querySelector('[data-custom]').onclick = () => { close(); setTimeout(() => customFoodForm(date, cur, q), 280); };
    },
  });
}

function customFoodForm(date, slot, name = '') {
  sheet({
    title: 'Otro alimento',
    body: `<form>
      <label class="field"><span>Nombre</span><input name="name" required value="${esc(name)}" placeholder="Ej.: Empanada de pollo"></label>
      <label class="field"><span>Porción</span><input name="portion" placeholder="Ej.: 1 unidad"></label>
      <div class="fields2">
        <label class="field"><span>Calorías (kcal)</span><input name="kcal" inputmode="numeric" required></label>
        <label class="field"><span>Proteína (g)</span><input name="prot" inputmode="decimal" placeholder="0"></label>
      </div>
      <p class="xs faint" style="margin:-4px 2px 12px">Si tiene etiqueta nutricional, copiá los valores de la porción que comiste.</p>
      <label class="row card" style="margin-bottom:14px;padding:12px 14px"><span class="grow small">Guardar en “Mis alimentos”</span><input type="checkbox" class="switch" name="save" checked></label>
      <button class="btn primary block lg">Agregar</button>
    </form>`,
    onMount: (b, close) => {
      b.querySelector('form').onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        const kcal = parseDec(f.kcal.value), prot = parseDec(f.prot.value) || 0;
        if (kcal == null || kcal < 0 || kcal > 5000) { toast('Revisá las calorías.'); return; }
        const food = { id: 'my-' + uid(), name: f.name.value.trim(), portion: f.portion.value.trim(), kcal, prot };
        if (f.save.checked) { const mine = await getConfig('myfoods'); mine.unshift(food); await setConfig('myfoods', mine.slice(0, 200)); }
        await addFood(date, slot, food, 1);
        close(); toast(`${food.name} agregado`); bus.refresh();
      };
      setTimeout(() => b.querySelector('[name=kcal]').focus(), 350);
    },
  });
}

function editFoodItem(item) {
  if (!item) return;
  let qty = item.qty || 1;
  sheet({
    title: item.name,
    body: `<p class="small muted" style="margin:-4px 2px 12px">${esc(item.portion || '')}${item.est ? ' · estimación casera' : ''}</p>
      <div class="field"><span>Cantidad de porciones</span><div class="stepper"><button type="button" data-q="-0.5">−</button><span class="val" data-qv style="font-size:42px">${String(qty).replace('.', ',')}</span><button type="button" data-q="0.5">+</button></div></div>
      <div class="fields2">
        <label class="field"><span>kcal por porción</span><input name="kcal" inputmode="numeric" value="${item.kcal}"></label>
        <label class="field"><span>Proteína por porción (g)</span><input name="prot" inputmode="decimal" value="${String(item.prot).replace('.', ',')}"></label>
      </div>
      <div class="card center" style="margin-bottom:14px"><span class="muted small">Total</span> <b class="num" data-tot></b></div>
      <button class="btn primary block lg" data-save>Guardar</button>
      <button class="btn danger block" data-del style="margin-top:10px">Quitar alimento</button>`,
    onMount: (b, close) => {
      const tot = () => { const k = parseDec(b.querySelector('[name=kcal]').value) || 0, p = parseDec(b.querySelector('[name=prot]').value) || 0; b.querySelector('[data-tot]').textContent = `${fmtK(k * qty)} kcal · ${Math.round(p * qty)} g`; };
      b.querySelectorAll('[data-q]').forEach((x) => x.onclick = () => { qty = Math.max(0.5, Math.min(10, qty + Number(x.dataset.q))); b.querySelector('[data-qv]').textContent = String(qty).replace('.', ','); tot(); });
      b.querySelectorAll('input').forEach((x) => x.oninput = tot); tot();
      b.querySelector('[data-save]').onclick = async () => {
        item.qty = qty; item.kcal = Math.round(parseDec(b.querySelector('[name=kcal]').value) || 0); item.prot = parseDec(b.querySelector('[name=prot]').value) || 0;
        await db.put('foodlog', item); close(); bus.refresh();
      };
      b.querySelector('[data-del]').onclick = async () => { await db.del('foodlog', item.id); close(); toast('Alimento quitado'); bus.refresh(); };
    },
  });
}

export function openNutritionSettings() {
  const s = settings().nutrition;
  sheet({
    title: 'Calorías y proteína',
    body: `<label class="row card" style="margin-bottom:14px;padding:12px 14px"><span class="grow"><b>Mostrar calorías</b><div class="xs muted">Si lo apagás, solo marcás comidas y agua.</div></span><input type="checkbox" class="switch" data-show ${s.show ? 'checked' : ''}></label>
      <div class="field"><span>Nivel de actividad</span><div class="list">${Object.entries(ACTIVITY).map(([k, a]) => `<label class="li"><input type="radio" name="act" value="${k}" ${s.activity === k ? 'checked' : ''}><div class="grow"><div class="title">${a.label}</div><div class="sub">${a.hint}</div></div></label>`).join('')}</div></div>
      <label class="field"><span>Referencia propia (opcional)</span><input data-custom inputmode="numeric" value="${s.customKcal || ''}" placeholder="Ej.: la que te indique un nutricionista"></label>
      <p class="xs faint" style="margin-bottom:14px">La referencia se calcula con la ecuación de energía para adolescentes del Institute of Medicine, con tu edad, altura y último peso. Es una estimación para no quedarte corto, no un límite. Para un plan personalizado, consultá con un nutricionista deportivo.</p>
      <button class="btn primary block lg" data-save>Guardar</button>
      <button class="btn ghost block" data-mine style="margin-top:10px">Gestionar “Mis alimentos”</button>`,
    onMount: (b, close) => {
      b.querySelector('[data-save]').onclick = () => {
        const act = b.querySelector('input[name=act]:checked')?.value || 'active';
        const c = parseInt(b.querySelector('[data-custom]').value, 10);
        updateSettings((x) => { x.nutrition.show = b.querySelector('[data-show]').checked; x.nutrition.activity = act; x.nutrition.customKcal = c > 800 && c < 9000 ? c : null; });
        close(); toast('Guardado'); bus.refresh();
      };
      b.querySelector('[data-mine]').onclick = () => { close(); setTimeout(manageMyFoods, 280); };
    },
  });
}

async function manageMyFoods() {
  const mine = await getConfig('myfoods');
  sheet({
    title: 'Mis alimentos',
    body: mine.length ? `<div class="list">${mine.map((f) => `<div class="li"><div class="grow"><div class="title">${esc(f.name)}</div><div class="sub">${esc(f.portion || '')} · ${fmtK(f.kcal)} kcal · ${Math.round(f.prot)} g</div></div><button class="icon-btn" data-del="${f.id}" aria-label="Eliminar">${icon('trash')}</button></div>`).join('')}</div>` : '<div class="empty">Todavía no guardaste alimentos propios.</div>',
    onMount: (b) => b.addEventListener('click', async (e) => {
      const d = e.target.closest('[data-del]'); if (!d) return;
      if (!(await confirmDialog('Eliminar', '¿Quitar este alimento de tu lista? Los registros ya guardados no cambian.', { ok: 'Eliminar', danger: true }))) return;
      await setConfig('myfoods', mine.filter((f) => f.id !== d.dataset.del));
      d.closest('.li').remove();
    }),
  });
}
