// Ilustraciones de ejercicios: figuras lineales animadas (SVG + SMIL).
// Cada pose define articulaciones en un lienzo de 160×100 con el piso en y=88.
// H cabeza · S hombro · M mitad de la espalda (opcional) · E codo · W mano · P cadera
// K rodilla · A tobillo · T punta del pie · E2/W2/K2/A2 = extremidades del lado lejano.
// Una pose tiene a/b (ida y vuelta), a/m/b, o frames: [...] para secuencias largas.

const P = (o) => o;

const STAND = P({ H: [80, 15], S: [80, 25], E: [80, 38], W: [80, 51], P: [80, 51], K: [80, 69], A: [80, 87], T: [90, 87] });
const PLANK_HIGH = P({ H: [110, 62], S: [100, 67], E: [100, 77], W: [100, 87], P: [68, 76], K: [49, 81], A: [30, 86], T: [31, 88] });
const CROUCH = P({ H: [104, 49], S: [98, 56], E: [99, 70], W: [100, 86], P: [76, 70], K: [90, 72], A: [80, 87], T: [90, 87] });
const QUAD = P({ H: [111, 58], S: [102, 64], M: [89, 65], E: [102, 76], W: [102, 87], P: [76, 67], K: [76, 85], A: [58, 87] });

export const POSES = {
  pushup: {
    a: P({ H: [110, 62], S: [100, 67], E: [100, 77], W: [100, 87], P: [68, 76], K: [49, 81], A: [30, 86] }),
    b: P({ H: [112, 76], S: [102, 79], E: [92, 73], W: [100, 87], P: [68, 81], K: [49, 83.5], A: [30, 86] }),
  },
  closepush: {
    a: P({ H: [110, 62], S: [100, 67], E: [99, 77], W: [99, 87], P: [68, 76], K: [49, 81], A: [30, 86] }),
    b: P({ H: [112, 76], S: [102, 79], E: [89, 76], W: [99, 87], P: [68, 81], K: [49, 83.5], A: [30, 86] }),
  },
  squat: {
    a: P({ H: [80, 15], S: [80, 25], E: [93, 25], W: [106, 25], P: [80, 51], K: [80, 69], A: [80, 87], T: [90, 87] }),
    b: P({ H: [95.7, 41.6], S: [89.3, 49.3], E: [102.3, 49.3], W: [115.3, 49.3], P: [72.6, 69.2], K: [90.3, 72.3], A: [80, 87], T: [90, 87] }),
  },
  lunge: {
    a: P({ H: [80, 15], S: [80, 25], E: [80, 39], W: [81, 51], P: [80, 51], K: [80, 69], A: [80, 87], T: [89, 87], K2: [80, 69], A2: [80, 87] }),
    b: P({ H: [70, 33], S: [70, 43], E: [70, 57], W: [71, 69], P: [70, 69], K: [88, 69], A: [88, 87], T: [97, 87], K2: [64, 86], A2: [47, 86] }),
  },
  pike: {
    a: P({ H: [106, 66], S: [98, 61], E: [101, 74], W: [104, 87], P: [70, 52], K: [60, 69.5], A: [50, 87] }),
    b: P({ H: [107.6, 73], S: [100, 68], E: [90, 76], W: [104, 87], P: [72, 50], K: [61, 68.5], A: [50, 87] }),
  },
  bridge: {
    a: P({ H: [122, 81], S: [112, 84], E: [100, 86], W: [89, 87], P: [86, 84], K: [72, 70], A: [70, 87], T: [61, 87] }),
    b: P({ H: [122, 81], S: [112, 84], E: [100, 86], W: [89, 87], P: [86, 72], K: [68, 69], A: [70, 87], T: [61, 87] }),
  },
  singlebridge: {
    a: P({ H: [122, 81], S: [112, 84], E: [100, 86], W: [89, 87], P: [86, 84], K: [72, 70], A: [70, 87], T: [61, 87], K2: [69, 79], A2: [52, 74] }),
    b: P({ H: [122, 81], S: [112, 84], E: [100, 86], W: [89, 87], P: [86, 72], K: [68, 69], A: [70, 87], T: [61, 87], K2: [69, 67], A2: [52, 62] }),
  },
  deadbug: {
    a: P({ H: [121, 76], S: [112, 82], E: [112, 69], W: [112, 56], P: [84, 82], K: [84, 64], A: [66, 64], E2: [112, 69], W2: [112, 56], K2: [84, 64], A2: [66, 64] }),
    b: P({ H: [121, 76], S: [112, 82], E: [124, 84], W: [137, 84], P: [84, 82], K: [84, 64], A: [66, 64], E2: [112, 69], W2: [112, 56], K2: [66, 79], A2: [48, 77] }),
  },
  plank: {
    a: P({ H: [112, 64], S: [102, 67], E: [102, 86], W: [116, 86], P: [70, 75], K: [50, 80.5], A: [30, 86] }),
    b: P({ H: [112, 63], S: [102, 66.5], E: [102, 86], W: [116, 86], P: [70, 74], K: [50, 80], A: [30, 86] }),
    static: true,
  },
  incline: {
    a: P({ H: [106, 36], S: [98, 42], E: [101, 54], W: [104, 66], P: [76, 60.5], K: [61, 73], A: [46, 86] }),
    b: P({ H: [111, 55], S: [102, 58], E: [94, 52], W: [104, 66], P: [78.5, 69.8], K: [62.2, 77.9], A: [46, 86] }),
    props: [['box', 96, 66.5, 46, 21.5]],
  },
  decline: {
    a: P({ H: [114, 57], S: [104, 61], E: [104, 74], W: [104, 87], P: [78, 64], K: [60, 65], A: [42, 66] }),
    b: P({ H: [116, 72], S: [106, 76], E: [95, 78], W: [104, 87], P: [80, 71], K: [61, 68], A: [42, 66] }),
    props: [['box', 22, 66, 26, 22]],
  },
  superman: {
    a: P({ H: [123, 77], S: [114, 84], E: [127, 85], W: [140, 85], P: [86, 84], K: [68, 85], A: [50, 86] }),
    b: P({ H: [123, 71], S: [114, 79], E: [127, 74], W: [140, 69], P: [86, 84], K: [68, 80], A: [51, 74] }),
  },
  snowangel: {
    a: P({ H: [123, 75], S: [114, 80], E: [101, 79], W: [89, 78], P: [86, 84], K: [68, 85], A: [50, 86] }),
    m: P({ H: [123, 75], S: [114, 80], E: [115, 75], W: [116, 70], P: [86, 84], K: [68, 85], A: [50, 86] }),
    b: P({ H: [123, 75], S: [114, 80], E: [127, 77], W: [140, 75], P: [86, 84], K: [68, 85], A: [50, 86] }),
  },
  birddog: {
    a: P({ H: [111, 58], S: [102, 64], E: [102, 76], W: [102, 87], P: [76, 67], K: [76, 85], A: [58, 87], E2: [102, 76], W2: [102, 87], K2: [76, 85], A2: [58, 87] }),
    b: P({ H: [111, 58], S: [102, 64], E: [115, 62], W: [128, 60], P: [76, 67], K: [76, 85], A: [58, 87], E2: [102, 76], W2: [102, 87], K2: [58, 66], A2: [40, 65] }),
  },
  calf: {
    a: P({ H: [80, 15], S: [80, 25], E: [80, 39], W: [80, 51], P: [80, 51], K: [80, 69], A: [80, 86], T: [90, 87] }),
    b: P({ H: [81, 9], S: [81, 19], E: [81, 33], W: [81, 45], P: [81, 45], K: [81, 63], A: [83, 80], T: [91, 87] }),
  },
  sideplank: {
    a: P({ H: [109.7, 69.7], S: [100, 72], E: [100, 86], W: [105, 87], P: [74.8, 77.9], K: [57.4, 81.9], A: [40, 86], E2: [101, 58], W2: [102, 45] }),
    b: P({ H: [109.7, 68.7], S: [100, 71], E: [100, 86], W: [105, 87], P: [74.8, 76.9], K: [57.4, 81.4], A: [40, 86], E2: [101, 57], W2: [102, 44] }),
    static: true,
  },
  // ----- v2 -----
  mountain: {
    frames: [
      { ...PLANK_HIGH, K2: [49, 81], A2: [30, 86] },
      { ...PLANK_HIGH, K: [86, 79], A: [70, 87], T: [72, 88], K2: [49, 81], A2: [30, 86] },
      { ...PLANK_HIGH, K2: [49, 81], A2: [30, 86] },
      { ...PLANK_HIGH, K2: [86, 79], A2: [70, 87] },
      { ...PLANK_HIGH, K2: [49, 81], A2: [30, 86] },
    ],
    dur: 1.6,
  },
  jack: {
    front: true,
    a: P({ H: [80, 15], S: [80, 26], E: [87, 37], W: [90, 49], E2: [73, 37], W2: [70, 49], P: [80, 50], K: [83, 68], A: [84, 86], K2: [77, 68], A2: [76, 86] }),
    b: P({ H: [80, 13], S: [80, 24], E: [91, 15], W: [97, 4], E2: [69, 15], W2: [63, 4], P: [80, 48], K: [89, 65], A: [96, 83], K2: [71, 65], A2: [64, 83] }),
    dur: 1.2,
  },
  wallsit: {
    a: P({ H: [64, 34], S: [64, 44], E: [72, 54], W: [80, 63], P: [64, 70], K: [82, 70], A: [82, 88], T: [92, 88] }),
    b: P({ H: [64, 33.5], S: [64, 43.5], E: [72, 53.5], W: [80, 62.5], P: [64, 70], K: [82, 70], A: [82, 88], T: [92, 88] }),
    static: true, props: [['wall', 52, 18, 7, 70]],
  },
  hollow: {
    a: P({ H: [117, 75], S: [108, 79], E: [121, 76], W: [134, 73], P: [84, 84], K: [66, 81], A: [48, 78] }),
    b: P({ H: [117, 74], S: [108, 78.5], E: [121, 75], W: [134, 72], P: [84, 84], K: [66, 80.5], A: [48, 77] }),
    static: true,
  },
  flutter: {
    a: P({ H: [119, 79], S: [110, 83], E: [100, 85], W: [90, 86], P: [84, 84], K: [66, 79], A: [48, 74], K2: [66, 83], A2: [48, 82] }),
    b: P({ H: [119, 79], S: [110, 83], E: [100, 85], W: [90, 86], P: [84, 84], K: [66, 83], A: [48, 82], K2: [66, 79], A2: [48, 74] }),
    dur: 1.1,
  },
  dip: {
    a: P({ H: [98, 30], S: [98, 40], E: [99, 53], W: [100, 66], P: [97, 66], K: [82, 72], A: [68, 86], T: [61, 87] }),
    b: P({ H: [98, 42], S: [98, 52], E: [110, 57], W: [100, 66], P: [97, 78], K: [80, 78], A: [68, 86], T: [61, 87] }),
    props: [['chair', 100, 66, 26, 22]],
  },
  stepup: {
    a: P({ H: [82, 14], S: [81, 24], E: [82, 37], W: [84, 49], P: [80, 50], K: [94, 56], A: [96, 70], T: [105, 70], K2: [80, 68], A2: [80, 86] }),
    b: P({ H: [95, -2], S: [94, 8], E: [95, 21], W: [96, 33], P: [94, 34], K: [95, 52], A: [96, 70], T: [105, 70], K2: [108, 40], A2: [104, 56] }),
    props: [['box', 92, 70, 30, 18]], dur: 2.4,
  },
  squatjump: {
    frames: [
      { ...STAND },
      P({ H: [95.7, 41.6], S: [89.3, 49.3], E: [79, 58], W: [70, 64], P: [72.6, 69.2], K: [90.3, 72.3], A: [80, 87], T: [90, 87] }),
      P({ H: [81, 1], S: [80, 11], E: [84, -1], W: [87, -13], P: [80, 37], K: [80, 55], A: [80, 73], T: [87, 78] }),
      P({ H: [90, 33], S: [86, 42], E: [96, 46], W: [106, 47], P: [76, 64], K: [88, 70], A: [80, 87], T: [90, 87] }),
      { ...STAND },
    ],
    dur: 2,
  },
  bulgarian: {
    a: P({ H: [85, 15], S: [84, 25], E: [84, 38], W: [85, 50], P: [84, 51], K: [87, 69], A: [88, 87], T: [97, 87], K2: [71, 63], A2: [54, 62] }),
    b: P({ H: [79, 31], S: [78, 41], E: [79, 54], W: [80, 66], P: [76, 67], K: [92, 70], A: [88, 87], T: [97, 87], K2: [64, 79], A2: [54, 62] }),
    props: [['chair', 28, 62, 26, 26]],
  },
  burpee: {
    frames: [
      { ...STAND },
      { ...CROUCH },
      { ...PLANK_HIGH },
      { ...CROUCH },
      P({ H: [80, 3], S: [80, 13], E: [81, 0], W: [82, -13], P: [80, 39], K: [80, 57], A: [80, 75], T: [86, 79] }),
      { ...STAND },
    ],
    dur: 3.2,
  },
  catcow: {
    a: { ...QUAD, H: [112, 52], M: [89, 71] },
    b: { ...QUAD, H: [108, 68], M: [89, 56] },
    dur: 3.6,
  },
  hipflexor: {
    a: P({ H: [81, 34], S: [80, 44], E: [81, 31], W: [82, 18], P: [80, 70], K: [98, 69], A: [98, 87], T: [107, 87], K2: [70, 86], A2: [52, 87] }),
    b: P({ H: [84, 36], S: [83, 46], E: [84, 33], W: [85, 20], P: [83, 72], K: [99, 70], A: [98, 87], T: [107, 87], K2: [70, 86], A2: [52, 87] }),
    dur: 4,
  },
  childpose: {
    a: P({ H: [104, 80], S: [95, 82], E: [108, 85], W: [121, 86], P: [70, 77], K: [84, 86], A: [66, 87] }),
    b: P({ H: [104.5, 80.5], S: [95.5, 82.5], E: [108, 85], W: [121, 86], P: [70.5, 77.5], K: [84, 86], A: [66, 87] }),
    static: true,
  },
};

const SEGS = [
  // [desde, hasta, grupo, capa]
  ['S', 'E2', 'arms', 'far'], ['E2', 'W2', 'arms', 'far'], ['P', 'K2', 'legs', 'far'], ['K2', 'A2', 'legs', 'far'],
  ['S', 'P', 'torso', 'body'], ['P', 'K', 'legs', 'body'], ['K', 'A', 'legs', 'body'], ['A', 'T', 'legs', 'body'],
  ['S', 'E', 'arms', 'arm'], ['E', 'W', 'arms', 'arm'],
];
const HEAD_R = 6.2;

function neckEnd(pose) {
  const [sx, sy] = pose.S, [hx, hy] = pose.H;
  const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  const k = Math.max(0, (L - HEAD_R + 0.5) / L);
  return [sx + dx * k, sy + dy * k];
}

const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function framesOf(def) {
  if (def.frames) return def.frames;
  return def.m ? [def.a, def.m, def.b, def.m, def.a] : [def.a, def.b, def.a];
}

function bbox(def) {
  const pts = framesOf(def).flatMap((p) => Object.values(p));
  for (const [, x, y, w, h] of def.props || []) pts.push([x, y], [x + w, y + h]);
  let x0 = Math.min(...pts.map((p) => p[0])) - 10, x1 = Math.max(...pts.map((p) => p[0])) + 10;
  let y0 = Math.min(...pts.map((p) => p[1])) - 10, y1 = 92;
  const w = x1 - x0, h = y1 - y0, target = 1.6;
  if (w / h < target) { const nw = h * target; x0 -= (nw - w) / 2; x1 = x0 + nw; }
  else { const nh = w / target; y0 -= nh - h; }
  return [x0, y0, x1 - x0, y1 - y0];
}

function propSVG([type, x, y, w, h]) {
  if (type === 'wall') return `<rect class="prop" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" stroke-width="1"/>`;
  if (type === 'chair') {
    return `<g class="prop-g"><rect class="prop" x="${x}" y="${y}" width="${w}" height="4" rx="1.5" stroke-width="1"/>
      <line class="prop-l" x1="${x + 3}" y1="${y + 4}" x2="${x + 3}" y2="${y + h}" stroke-width="2"/>
      <line class="prop-l" x1="${x + w - 3}" y1="${y + 4}" x2="${x + w - 3}" y2="${y + h}" stroke-width="2"/></g>`;
  }
  return `<rect class="prop" x="${x}" y="${y}" width="${w}" height="${h}" rx="3" stroke-width="1"/>`;
}

// Pose que mejor resume el ejercicio en una miniatura estática.
const THUMB = { pushup: 0, closepush: 0, incline: 0, decline: 0, plank: 0, sideplank: 0, pike: 0, mountain: 1, burpee: 1, squatjump: 1, jack: 1, wallsit: 0, hollow: 0, childpose: 0, catcow: 0, dip: 1, flutter: 0 };

/**
 * @param {string} key  clave de pose
 * @param {{animate?:boolean, hl?:string[], dur?:number, thick?:boolean}} opts
 */
export function figure(key, { animate = true, hl = [], dur, thick = false } = {}) {
  const def = POSES[key];
  if (!def) return '';
  const frames = framesOf(def);
  const anim = animate && !def.static && !reduceMotion();
  const ti = THUMB[key] ?? (def.frames ? 1 : frames.length > 3 ? 2 : 1);
  const base = anim ? frames[0] : frames[Math.min(ti, frames.length - 1)];
  const k = thick ? 1.5 : 0.82;
  const D = dur || def.dur || 2.8;
  const n = frames.length - 1;
  const keyTimes = frames.map((_, i) => +(i / n).toFixed(3)).join(';');
  const splines = Array(n).fill('.45 0 .55 1').join(';');
  const A = (attr, vals) => anim ? `<animate attributeName="${attr}" values="${vals.map((v) => +v.toFixed(2)).join(';')}" keyTimes="${keyTimes}" dur="${D}s" repeatCount="indefinite" calcMode="spline" keySplines="${splines}"/>` : '';
  const fallback = { E2: 'E', W2: 'W', K2: 'K', A2: 'A' };
  const get = (pose, j) => pose[j] || (fallback[j] ? pose[fallback[j]] : null);
  const has = (j) => frames.some((f) => f[j]);
  const hasM = has('M');

  const line = (from, to, cls, width, extra = '') => {
    if (!has(from) && !fallback[from]) return '';
    if (!has(to) && !fallback[to]) return '';
    const fa = get(base, from), ta = get(base, to);
    if (!fa || !ta) return '';
    const fr = frames.map((p) => get(p, from) || fa), tr = frames.map((p) => get(p, to) || ta);
    return `<line class="${cls}" x1="${fa[0]}" y1="${fa[1]}" x2="${ta[0]}" y2="${ta[1]}" stroke-width="${width}" ${extra}>
      ${A('x1', fr.map((p) => p[0]))}${A('y1', fr.map((p) => p[1]))}${A('x2', tr.map((p) => p[0]))}${A('y2', tr.map((p) => p[1]))}</line>`;
  };

  let segs = SEGS;
  if (hasM) segs = segs.flatMap((s) => (s[0] === 'S' && s[1] === 'P' ? [['S', 'M', 'torso', 'body'], ['M', 'P', 'torso', 'body']] : [s]));
  const isFarSeg = (s) => s[3] === 'far';
  const hasFar = (s) => has(s[1] === 'K2' || s[1] === 'E2' ? s[1] : s[0]);

  const far = segs.filter((s) => isFarSeg(s) && hasFar(s)).map(([f, t, g]) =>
    line(f, t, `${def.front ? '' : 'far'} ${hl.includes(g) ? 'hl' : ''}`, (def.front ? 5.4 : 5.2) * k, 'stroke="currentColor"')).join('');

  const nearSegs = (layer) => segs.filter((s) => s[3] === layer);
  const withHalo = (layer) => nearSegs(layer).map(([f, t]) => line(f, t, 'halo', 9.5 * k, 'stroke="var(--fig-bg, var(--surface))"')).join('') +
    nearSegs(layer).map(([f, t, g]) => line(f, t, hl.includes(g) ? 'hl' : '', 5.4 * k, 'stroke="currentColor"')).join('');

  const ne = frames.map(neckEnd);
  const nb = neckEnd(base);
  const neck = `<line x1="${base.S[0]}" y1="${base.S[1]}" x2="${nb[0]}" y2="${nb[1]}" stroke="currentColor" stroke-width="${5 * k}" class="${hl.includes('torso') ? 'hl' : ''}">
    ${A('x1', frames.map((p) => p.S[0]))}${A('y1', frames.map((p) => p.S[1]))}${A('x2', ne.map((p) => p[0]))}${A('y2', ne.map((p) => p[1]))}</line>`;
  const head = `<circle cx="${base.H[0]}" cy="${base.H[1]}" r="${HEAD_R * (thick ? 1.05 : 0.92)}" fill="currentColor" stroke="var(--fig-bg, var(--surface))" stroke-width="${2.4 * k}">
    ${A('cx', frames.map((p) => p.H[0]))}${A('cy', frames.map((p) => p.H[1]))}</circle>`;

  const [vx, vy, vw, vh] = bbox(def);
  return `<svg class="fig" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <line class="ground" x1="${vx}" x2="${vx + vw}" y1="88.5" y2="88.5" stroke-width="1.2" stroke-linecap="round"/>
    ${(def.props || []).map(propSVG).join('')}
    <g stroke-linecap="round" stroke-linejoin="round" fill="none">
      ${def.front ? '' : far}
      ${withHalo('body')}
      ${neck}
      ${head}
      ${def.front ? far : ''}
      ${withHalo('arm')}
    </g>
  </svg>`;
}
