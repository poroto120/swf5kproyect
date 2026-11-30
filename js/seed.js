// Datos iniciales: planificación semanal, ejercicios, rutinas, hábitos,
// plan progresivo de 5 km e ideas de comidas. Nada de esto es personal:
// peso, edad y altura se cargan en el dispositivo durante el onboarding.

// ---------------------------------------------------------------------------
// Planificación semanal v3 (vacaciones de verano hasta la pasantía). Editable desde la app.
// ---------------------------------------------------------------------------
export const PLAN_VERSION = 3;

// Vacaciones de verano (hasta la pasantía de enero): fútbol, básquet, BJJ a la mañana.
// Running 2 veces por semana en los días sin fútbol; domingo de descanso.
const PLAN_TEXT = {
  1: `LUNES — RUNNING + BÁSQUET
06:30 | Despertar
07:00-08:00 | Running · plan 5K
08:00-08:40 | Ducha y desayuno
10:00-12:00 | Emprendimiento
12:15-13:00 | Almuerzo
13:00-14:30 | Descanso
14:30-15:00 | Merienda
15:30-18:00 | Básquet
18:15-18:45 | Recuperación y ducha
19:00-19:45 | Cena
20:30-21:00 | Preparar el día siguiente
21:45 | Desconexión
22:15 | Dormir`,
  2: `MARTES — FÚTBOL + CALISTENIA
06:45 | Despertar
07:00-07:30 | Desayuno
08:00-10:00 | Fútbol
10:15-10:45 | Media mañana y ducha
10:45-12:15 | Emprendimiento
12:15-13:00 | Almuerzo
13:00-16:30 | Tiempo libre
16:30-17:00 | Merienda
17:00-17:45 | Calistenia A
17:45-18:05 | Movilidad
19:00-19:45 | Cena
20:30-21:00 | Preparar el día siguiente
21:45 | Desconexión
22:15 | Dormir`,
  3: `MIÉRCOLES — FÚTBOL + BJJ + BÁSQUET
06:45 | Despertar
07:00-07:30 | Desayuno
08:00-10:00 | Fútbol
10:00-10:20 | Colación y agua
10:30-11:30 | BJJ
11:45-12:15 | Ducha y recuperación
12:15-13:00 | Almuerzo
13:00-14:30 | Siesta o descanso
14:30-15:00 | Merienda
15:30-18:00 | Básquet
18:15-18:45 | Recuperación y ducha
19:00-19:45 | Cena
20:30-21:00 | Preparar el día siguiente
21:30 | Desconexión
22:00 | Dormir`,
  4: `JUEVES — FÚTBOL + BJJ
06:45 | Despertar
07:00-07:30 | Desayuno
08:00-10:00 | Fútbol
10:00-10:20 | Colación y agua
10:30-11:30 | BJJ
11:45-12:15 | Ducha y recuperación
12:15-13:00 | Almuerzo
13:00-15:00 | Tiempo libre
15:00-16:30 | Emprendimiento
16:30-17:00 | Merienda
17:30-17:50 | Movilidad
19:00-19:45 | Cena
20:30-21:00 | Preparar el día siguiente
21:45 | Desconexión
22:15 | Dormir`,
  5: `VIERNES — FÚTBOL + BJJ + BÁSQUET
06:45 | Despertar
07:00-07:30 | Desayuno
08:00-10:00 | Fútbol
10:00-10:20 | Colación y agua
10:30-11:30 | BJJ
11:45-12:15 | Ducha y recuperación
12:15-13:00 | Almuerzo
13:00-14:30 | Siesta o descanso
14:30-15:00 | Merienda
15:30-18:00 | Básquet
18:15-18:45 | Recuperación y ducha
19:00-19:45 | Cena
19:45-22:00 | Amigos, familia y ocio
22:30 | Dormir`,
  6: `SÁBADO — RUNNING + FUERZA
07:30 | Despertar
08:00-09:00 | Running · plan 5K
09:00-09:40 | Desayuno
10:00-10:45 | Calistenia B
12:30-13:30 | Almuerzo
13:30-19:00 | Amigos, familia y ocio
19:30 | Cena
22:30 | Dormir`,
  0: `DOMINGO — DESCANSO Y PLANIFICACIÓN
08:00 | Despertar
09:00-09:30 | Caminata suave opcional
10:00-10:20 | Movilidad
12:30 | Almuerzo
14:00-17:00 | Familia, amigos y ocio
17:00-17:30 | Revisar objetivos
19:00 | Cena
21:00-21:30 | Preparar lunes
22:00 | Dormir`,
};

/** Clasifica un bloque por su título: categoría, tipo y si cuenta para el progreso. */
export function classify(title) {
  const t = title.toLowerCase();
  const optional = /opcional/.test(t);
  const r = (cat, kind, track, extra = {}) => ({ cat, kind, track, optional, ...extra });
  const rt = t.match(/calistenia\s*([a-z])\b/);
  if (rt) return r('deporte', 'calisthenics', true, { routine: rt[1].toUpperCase() });
  if (/express/.test(t)) return r('deporte', 'calisthenics', true, { routine: 'X' });
  if (/calistenia|fuerza/.test(t)) return r('deporte', 'calisthenics', true, { routine: 'A' });
  if (/pretemporada/.test(t)) return r('deporte', 'preseason', true);
  if (/f[úu]tbol/.test(t)) return r('deporte', 'football', true);
  if (/b[áa]squet|basket/.test(t)) return r('deporte', 'basketball', true);
  if (/bjj|jiu/.test(t)) return r('deporte', 'bjj', true);
  if (/running|trote|correr/.test(t)) return r('deporte', 'run', true, /plan 5k/.test(t) ? { plan5k: true } : {});
  if (/caminata/.test(t)) return r('deporte', 'walk', true);
  if (/movilidad/.test(t)) return r('deporte', 'mobility', true);
  if (/recuperaci/.test(t)) return r('deporte', 'recovery', false);
  if (/colegio/.test(t)) return r('academia', 'school', true);
  if (/repaso/.test(t)) return r('academia', 'review', true);
  if (/ex[áa]men/.test(t)) return r('academia', 'exams', true);
  if (/estudio|estudiar/.test(t)) return r('academia', 'study', true);
  if (/emprend|empresa|socio/.test(t)) return r('emprendimiento', 'venture', true);
  if (/\btrabajo\b/.test(t)) return r('trabajo', 'work', true);
  if (/revisar objetivos/.test(t)) return r('personal', 'goals', true);
  if (/preparar/.test(t)) return r('personal', 'prep', true);
  if (/desayuno|almuerzo|merienda|cena|colaci|media ma[ñn]ana/.test(t)) return r('comida', 'meal', false);
  if (/dormir/.test(t)) return r('personal', 'sleep', false);
  if (/despertar/.test(t)) return r('personal', 'wake', false);
  if (/desconexi/.test(t)) return r('personal', 'disconnect', false);
  if (/leer|lectura/.test(t)) return r('personal', 'read', true);
  return r('libre', 'free', false);
}

export function buildPlan() {
  const plan = {};
  for (const [wd, text] of Object.entries(PLAN_TEXT)) {
    const lines = text.trim().split('\n');
    const [, theme = ''] = lines[0].split('—').map((s) => s.trim());
    plan[wd] = {
      theme,
      blocks: lines.slice(1).map((line, i) => {
        const [time, title] = line.split('|').map((s) => s.trim());
        const [start, end = ''] = time.split('-');
        return { id: `v3d${wd}-${String(i).padStart(2, '0')}`, start, end, title, ...classify(title) };
      }),
    };
  }
  return plan;
}

export const CATEGORIES = {
  trabajo: 'Trabajo',
  deporte: 'Deportes',
  academia: 'Academia',
  emprendimiento: 'Emprendimiento',
  personal: 'Personal',
  comida: 'Comida',
  libre: 'Libre / descanso',
};

export const KINDS = {
  work: 'Trabajo', school: 'Colegio', study: 'Estudio', review: 'Repaso', exams: 'Exámenes',
  run: 'Running', walk: 'Caminata', calisthenics: 'Calistenia', bjj: 'BJJ', football: 'Fútbol', basketball: 'Básquet', preseason: 'Pretemporada', mobility: 'Movilidad', recovery: 'Recuperación',
  venture: 'Emprendimiento', goals: 'Revisar objetivos', prep: 'Preparar día siguiente', read: 'Lectura',
  meal: 'Comida', sleep: 'Dormir', wake: 'Despertar', disconnect: 'Desconexión', free: 'Libre / descanso',
};

// Deportes de equipo con registro propio (tipo de sesión y estadísticas).
export const SPORTS = {
  football: { label: 'Fútbol', icon: 'ball', color: 'var(--c-venture)', days: 'Mar a vie · 08:00', min: 120, types: ['Entrenamiento', 'Partido', 'Físico', 'Técnico-táctico', 'Regenerativo'], stats: [['goals', 'Goles'], ['assists', 'Asistencias']] },
  basketball: { label: 'Básquet', icon: 'hoop', color: 'var(--c-sport)', days: 'Lun · mié · vie · 15:30', min: 150, types: ['Entrenamiento', 'Partido', 'Físico', 'Tiro', 'Táctico'], stats: [['points', 'Puntos'], ['rebounds', 'Rebotes'], ['assists', 'Asistencias']] },
};

// ---------------------------------------------------------------------------
// Ejercicios (con poses para la ilustración animada en js/figures.js)
// ---------------------------------------------------------------------------
export const EXERCISES = {
  pushup: {
    name: 'Flexiones', type: 'reps', rest: 75, pose: 'pushup', hl: ['arms'],
    desc: 'Empuje horizontal con el peso del cuerpo. Trabaja pecho, hombros y tríceps, con el core activo.',
    tech: ['Manos apenas más anchas que los hombros, dedos hacia adelante.', 'Cuerpo en línea recta de talones a cabeza: apretá glúteos y abdomen.', 'Bajá hasta que el pecho quede a unos centímetros del piso, codos a unos 45° del torso.', 'Empujá el piso y extendé los brazos sin bloquear los codos de golpe.'],
    errors: ['Cadera caída o demasiado alta.', 'Codos abiertos a 90° (carga el hombro).', 'Recorrido corto.'],
    easier: 'Hacelas con las manos sobre una silla o la cama (flexión inclinada) o con rodillas apoyadas.',
  },
  squat: {
    name: 'Sentadillas', type: 'reps', rest: 60, pose: 'squat', hl: ['legs'],
    desc: 'Patrón básico de pierna: cuádriceps, glúteos e isquios. Base para correr y para BJJ.',
    tech: ['Pies a la altura de los hombros, puntas un poco hacia afuera.', 'Llevá la cadera hacia atrás y abajo como si te sentaras.', 'Rodillas en la dirección de las puntas de los pies; talones apoyados.', 'Bajá hasta donde mantengas la espalda neutra y subí empujando el piso.'],
    errors: ['Rodillas que se cierran hacia adentro.', 'Talones que se levantan.', 'Espalda redondeada al bajar.'],
    easier: 'Sentate y parate de una silla controlando la bajada.',
  },
  'reverse-lunge': {
    name: 'Zancadas atrás', type: 'reps', rest: 60, pose: 'lunge', hl: ['legs'], perSide: true,
    desc: 'Trabajo unilateral de pierna y equilibrio. La zancada hacia atrás es más amable con las rodillas.',
    tech: ['De pie, dá un paso largo hacia atrás.', 'Bajá hasta que la rodilla de atrás quede cerca del piso.', 'Rodilla de adelante sobre el tobillo, torso erguido.', 'Volvé empujando con el talón de la pierna de adelante.'],
    errors: ['Paso demasiado corto.', 'Torso inclinado hacia adelante.', 'Rodilla de adelante que se va hacia adentro.'],
    easier: 'Agarrate de una pared o silla para el equilibrio.',
  },
  pike: {
    name: 'Pike push-ups', type: 'reps', rest: 75, pose: 'pike', hl: ['arms'],
    desc: 'Empuje vertical: fortalece hombros y tríceps. Prepara para movimientos más avanzados.',
    tech: ['Desde flexión, subí la cadera hasta formar una V invertida.', 'Manos al ancho de los hombros, mirada hacia los pies.', 'Doblá los codos llevando la cabeza hacia el piso, por delante de las manos.', 'Empujá hasta extender los brazos.'],
    errors: ['Cadera que baja durante la repetición.', 'Codos muy abiertos.', 'Golpear la cabeza: bajá controlado.'],
    easier: 'Reducí el recorrido o apoyá las rodillas en el piso.',
  },
  'glute-bridge': {
    name: 'Puente de glúteos', type: 'reps', rest: 45, pose: 'bridge', hl: ['legs'],
    desc: 'Activa glúteos e isquios y protege la zona lumbar. Muy útil para correr y para el puente en BJJ.',
    tech: ['Boca arriba, rodillas dobladas, pies apoyados cerca de la cadera.', 'Empujá con los talones y subí la cadera.', 'Arriba, hombros-cadera-rodillas en línea; apretá glúteos 1 segundo.', 'Bajá controlado sin apoyar del todo.'],
    errors: ['Arquear la zona lumbar en vez de usar glúteos.', 'Empujar con la punta de los pies.'],
    easier: 'Reducí el recorrido o la cantidad de repeticiones.',
  },
  'dead-bug': {
    name: 'Dead bug', type: 'reps', rest: 45, pose: 'deadbug', hl: ['torso'], perSide: true,
    desc: 'Core anti-extensión: estabilidad del tronco con movimiento de brazos y piernas.',
    tech: ['Boca arriba, brazos al techo y rodillas a 90° sobre la cadera.', 'Pegá la zona lumbar al piso.', 'Extendé un brazo hacia atrás y la pierna contraria hacia adelante, despacio.', 'Volvé al centro y cambiá de lado.'],
    errors: ['Despegar la espalda baja del piso.', 'Ir rápido: el control es el ejercicio.'],
    easier: 'Mové solo las piernas, de a una.',
  },
  plank: {
    name: 'Plancha', type: 'time', rest: 45, pose: 'plank', hl: ['torso'],
    desc: 'Isométrico de core: mantiene el tronco firme. Base de casi todo.',
    tech: ['Antebrazos en el piso, codos debajo de los hombros.', 'Cuerpo en línea recta; apretá glúteos y abdomen.', 'Mirada al piso, cuello neutro.', 'Respirá normal durante todo el tiempo.'],
    errors: ['Cadera hundida.', 'Cadera muy alta.', 'Aguantar la respiración.'],
    easier: 'Apoyá las rodillas o acortá el tiempo.',
  },
  'incline-pushup': {
    name: 'Flexiones inclinadas', type: 'reps', rest: 60, pose: 'incline', hl: ['arms'],
    desc: 'Flexión con manos elevadas (silla firme, cama o escalón). Permite más volumen con buena técnica.',
    tech: ['Manos sobre una superficie firme y estable.', 'Cuerpo recto de talones a cabeza.', 'Bajá el pecho hasta el borde de la superficie.', 'Empujá hasta extender los brazos.'],
    errors: ['Usar una silla que se mueve.', 'Cadera caída.'],
    easier: 'Usá una superficie más alta.',
  },
  'close-pushup': {
    name: 'Flexiones cerradas', type: 'reps', rest: 75, pose: 'closepush', hl: ['arms'],
    desc: 'Flexión con manos juntas: más énfasis en tríceps.',
    tech: ['Manos debajo del pecho, más juntas que los hombros.', 'Codos pegados al cuerpo al bajar.', 'Cuerpo en línea recta todo el tiempo.', 'Subí extendiendo completamente los brazos.'],
    errors: ['Abrir los codos.', 'Muñecas incómodas: separá un poco las manos.'],
    easier: 'Hacelas inclinadas o con rodillas apoyadas.',
  },
  superman: {
    name: 'Superman', type: 'reps', rest: 45, pose: 'superman', hl: ['torso'],
    desc: 'Fortalece la cadena posterior: espalda baja, glúteos y hombros.',
    tech: ['Boca abajo con brazos estirados al frente.', 'Levantá brazos, pecho y piernas a la vez, poco recorrido.', 'Sostené 1–2 segundos arriba.', 'Bajá controlado.'],
    errors: ['Levantar la cabeza mirando al frente (mirá al piso).', 'Hacerlo con impulso.'],
    easier: 'Alterná: levantá solo brazos o solo piernas.',
  },
  'snow-angel': {
    name: 'Reverse snow angels', type: 'reps', rest: 45, pose: 'snowangel', hl: ['arms'],
    desc: 'Espalda alta y hombros: mejora la postura y compensa las flexiones.',
    tech: ['Boca abajo, brazos al costado del cuerpo, palmas hacia el piso.', 'Despegá brazos y pecho apenas del piso.', 'Llevá los brazos en arco hasta arriba de la cabeza sin apoyarlos.', 'Volvé por el mismo camino, lento.'],
    errors: ['Subir los hombros hacia las orejas.', 'Apoyar los brazos en el recorrido.'],
    easier: 'Hacé un recorrido más corto.',
  },
  'bird-dog': {
    name: 'Bird dog', type: 'reps', rest: 45, pose: 'birddog', hl: ['torso'], perSide: true,
    desc: 'Estabilidad de core y cadera en cuatro apoyos.',
    tech: ['Manos debajo de los hombros, rodillas debajo de la cadera.', 'Extendé un brazo al frente y la pierna contraria atrás.', 'Cadera nivelada, espalda neutra, sin rotar.', 'Pausa de 1 segundo y volvé.'],
    errors: ['Rotar la cadera.', 'Arquear la espalda al extender la pierna.'],
    easier: 'Extendé solo la pierna o solo el brazo.',
  },
  'calf-raise': {
    name: 'Elevaciones de pantorrillas', type: 'reps', rest: 40, pose: 'calf', hl: ['legs'],
    desc: 'Fortalece gemelos y tobillos: clave para correr con menos molestias.',
    tech: ['De pie, pies al ancho de la cadera (podés apoyar una mano en la pared).', 'Subí en puntas de pie lo más alto posible.', 'Pausa arriba.', 'Bajá lento hasta apoyar el talón.'],
    errors: ['Rebotar.', 'Recorrido corto.'],
    easier: 'Hacelas con apoyo y menos repeticiones.',
  },
  'side-plank': {
    name: 'Plancha lateral', type: 'time', rest: 40, pose: 'sideplank', hl: ['torso'], perSide: true,
    desc: 'Core lateral (oblicuos) y estabilidad de hombro y cadera.',
    tech: ['De costado, antebrazo apoyado con el codo debajo del hombro.', 'Elevá la cadera hasta alinear tobillos, cadera y hombros.', 'No dejes caer la cadera.', 'Mantené el tiempo y cambiá de lado.'],
    errors: ['Cadera que cae.', 'Hombro hundido.'],
    easier: 'Apoyá la rodilla de abajo.',
  },
  // ----- v2: potencia, piernas, cardio y movilidad -----
  'squat-jump': {
    name: 'Sentadilla con salto', type: 'reps', rest: 60, pose: 'squatjump', hl: ['legs'], group: 'Piernas',
    desc: 'Potencia de piernas: saltar y aterrizar bien es clave para el fútbol y para arrancar rápido.',
    tech: ['Bajá a media sentadilla con los brazos atrás.', 'Saltá explosivo extendiendo cadera, rodillas y tobillos.', 'Aterrizá suave sobre la parte delantera del pie, rodillas alineadas.', 'Estabilizá un segundo y repetí.'],
    errors: ['Aterrizar con las piernas rígidas.', 'Rodillas que se van hacia adentro al caer.'],
    easier: 'Sentadilla rápida subiendo a puntas de pie, sin despegar.',
  },
  'bulgarian-squat': {
    name: 'Sentadilla búlgara', type: 'reps', rest: 75, pose: 'bulgarian', hl: ['legs'], perSide: true, group: 'Piernas',
    desc: 'La mejor pierna en casa: fuerza unilateral, glúteos y estabilidad de rodilla.',
    tech: ['Empeine del pie de atrás apoyado en una silla firme.', 'Pie de adelante a un paso largo de la silla.', 'Bajá vertical hasta que la rodilla de atrás casi toque el piso.', 'Subí empujando con el talón de adelante.'],
    errors: ['Pie de adelante demasiado cerca de la silla.', 'Rodilla de adelante hacia adentro.', 'Inclinarse mucho hacia adelante.'],
    easier: 'Zancada normal sin apoyar el pie atrás, o con menos recorrido.',
  },
  'step-up': {
    name: 'Subidas al escalón', type: 'reps', rest: 50, pose: 'stepup', hl: ['legs'], perSide: true, group: 'Piernas',
    desc: 'Fuerza de pierna unilateral y equilibrio, con transferencia directa a correr y subir escaleras.',
    tech: ['Usá un escalón o una silla firme contra la pared.', 'Apoyá el pie completo arriba.', 'Subí empujando con esa pierna, sin impulsarte con la de abajo.', 'Bajá controlado y repetí.'],
    errors: ['Impulsarse con la pierna de abajo.', 'Rodilla que se va hacia adentro.'],
    easier: 'Usá un escalón más bajo.',
  },
  'wall-sit': {
    name: 'Sentadilla en pared', type: 'time', rest: 45, pose: 'wallsit', hl: ['legs'], group: 'Piernas',
    desc: 'Isométrico de piernas: cuádriceps y resistencia para fútbol y BJJ.',
    tech: ['Espalda apoyada en la pared.', 'Bajá hasta que los muslos queden casi paralelos al piso.', 'Rodillas sobre los tobillos, peso en los talones.', 'Mantené el tiempo respirando.'],
    errors: ['Rodillas por delante de las puntas de los pies.', 'Apoyar las manos en las piernas.'],
    easier: 'Bajá menos (ángulo de rodilla más abierto).',
  },
  'single-bridge': {
    name: 'Puente a una pierna', type: 'reps', rest: 45, pose: 'singlebridge', hl: ['legs'], perSide: true, group: 'Piernas',
    desc: 'Glúteo e isquios lado por lado: previene lesiones en corredores y futbolistas.',
    tech: ['Boca arriba, un pie apoyado y la otra pierna estirada.', 'Empujá con el talón y subí la cadera.', 'Cadera nivelada, sin girar.', 'Bajá controlado.'],
    errors: ['Rotar la cadera.', 'Hacer fuerza con la zona lumbar.'],
    easier: 'Puente con las dos piernas.',
  },
  'single-calf': {
    name: 'Pantorrilla a una pierna', type: 'reps', rest: 40, pose: 'calf', hl: ['legs'], perSide: true, group: 'Piernas',
    desc: 'Tobillo y gemelo fuertes: menos molestias al correr y en los cambios de ritmo.',
    tech: ['Parate en un pie, con una mano en la pared.', 'Subí en punta de pie lo más alto posible.', 'Pausa arriba.', 'Bajá lento hasta apoyar el talón.'],
    errors: ['Rebotar.', 'Doblar la rodilla para ayudarte.'],
    easier: 'Hacelo con las dos piernas.',
  },
  'decline-pushup': {
    name: 'Flexiones declinadas', type: 'reps', rest: 75, pose: 'decline', hl: ['arms'], group: 'Empuje',
    desc: 'Flexión con los pies elevados: más carga en hombros y pecho alto.',
    tech: ['Pies sobre una silla o la cama.', 'Manos un poco más anchas que los hombros.', 'Cuerpo recto, bajá controlado.', 'Empujá hasta extender los brazos.'],
    errors: ['Cadera caída.', 'Cabeza adelantada.'],
    easier: 'Flexiones normales.',
  },
  'diamond-pushup': {
    name: 'Flexiones diamante', type: 'reps', rest: 75, pose: 'closepush', hl: ['arms'], group: 'Empuje',
    desc: 'Manos juntas formando un diamante: máximo trabajo de tríceps.',
    tech: ['Juntá índices y pulgares debajo del pecho.', 'Codos pegados al cuerpo al bajar.', 'Cuerpo en línea recta.', 'Subí hasta extender.'],
    errors: ['Abrir los codos.', 'Cadera caída.'],
    easier: 'Flexiones cerradas inclinadas.',
  },
  'chair-dip': {
    name: 'Fondos en silla', type: 'reps', rest: 60, pose: 'dip', hl: ['arms'], group: 'Empuje',
    desc: 'Tríceps y hombros con una silla firme o un sillón.',
    tech: ['Manos en el borde de una silla firme, dedos hacia adelante.', 'Piernas flexionadas adelante.', 'Bajá doblando los codos hacia atrás hasta unos 90°.', 'Subí empujando con las palmas.'],
    errors: ['Abrir los codos hacia los costados.', 'Bajar demasiado (molestia en hombros).', 'Silla que se desliza: apoyala contra la pared.'],
    easier: 'Pies más cerca y menos recorrido.',
  },
  'mountain-climber': {
    name: 'Escaladores', type: 'time', rest: 40, pose: 'mountain', hl: ['legs', 'torso'], group: 'Cardio',
    desc: 'Core y cardio a la vez: rodillas al pecho en posición de plancha.',
    tech: ['Desde plancha alta, manos debajo de los hombros.', 'Llevá una rodilla al pecho y volvé, alternando.', 'Cadera baja y estable.', 'Primero técnica, después velocidad.'],
    errors: ['Cadera muy alta.', 'Hombros por detrás de las manos.'],
    easier: 'Lento, de a una pierna, o con las manos en una silla.',
  },
  'jumping-jack': {
    name: 'Jumping jacks', type: 'time', rest: 30, pose: 'jack', hl: ['legs', 'arms'], group: 'Cardio', front: true,
    desc: 'Entrada en calor y cardio: suben las pulsaciones y activan hombros y piernas.',
    tech: ['Saltá abriendo piernas y subiendo los brazos por arriba de la cabeza.', 'Volvé cerrando piernas y bajando brazos.', 'Aterrizá suave sobre la parte delantera del pie.', 'Respirá con ritmo.'],
    errors: ['Caer con los talones de golpe.', 'Brazos a medias.'],
    easier: 'Sin salto: abrí una pierna por vez.',
  },
  burpee: {
    name: 'Burpees', type: 'reps', rest: 60, pose: 'burpee', hl: ['legs', 'arms'], group: 'Cardio',
    desc: 'Movimiento completo: fuerza, potencia y cardio en una sola repetición.',
    tech: ['De pie, bajá y apoyá las manos en el piso.', 'Llevá los pies atrás a plancha.', 'Volvé los pies hacia las manos.', 'Saltá con los brazos arriba.'],
    errors: ['Hundir la cadera en la plancha.', 'Aterrizar duro.'],
    easier: 'Sin salto y llevando los pies atrás de a uno.',
  },
  'hollow-hold': {
    name: 'Hollow hold', type: 'time', rest: 40, pose: 'hollow', hl: ['torso'], group: 'Core',
    desc: 'Core de gimnasta: tronco firme como una banana. Transfiere a todo.',
    tech: ['Boca arriba, zona lumbar pegada al piso.', 'Despegá hombros y piernas a la vez.', 'Brazos estirados por detrás de la cabeza.', 'Mantené sin que la espalda se despegue.'],
    errors: ['Arquear la zona lumbar.', 'Aguantar la respiración.'],
    easier: 'Rodillas dobladas y brazos a los costados.',
  },
  'flutter-kicks': {
    name: 'Patadas alternas', type: 'time', rest: 40, pose: 'flutter', hl: ['torso', 'legs'], group: 'Core',
    desc: 'Core inferior y flexores de cadera con las piernas en movimiento.',
    tech: ['Boca arriba, lumbar pegada al piso (manos debajo de la cola si hace falta).', 'Piernas estiradas, apenas despegadas.', 'Subí y bajá alternando, con poco recorrido.', 'Movimiento controlado.'],
    errors: ['Despegar la lumbar.', 'Patadas muy grandes.'],
    easier: 'Rodillas un poco dobladas o piernas más altas.',
  },
  'cat-cow': {
    name: 'Gato-vaca', type: 'reps', rest: 10, pose: 'catcow', hl: ['torso'], group: 'Movilidad',
    desc: 'Movilidad de columna: ideal después de BJJ o de muchas horas sentado.',
    tech: ['En cuatro apoyos.', 'Inhalá bajando el abdomen y mirando adelante (vaca).', 'Exhalá redondeando la espalda (gato).', 'Lento y controlado.'],
    errors: ['Hacerlo rápido.', 'Mover solo el cuello.'],
    easier: 'Menos recorrido.',
  },
  'hip-flexor': {
    name: 'Estiramiento de cadera', type: 'time', rest: 10, pose: 'hipflexor', hl: ['legs'], perSide: true, group: 'Movilidad',
    desc: 'Abre la cadera: compensa el trabajo sentado y los kilómetros corriendo.',
    tech: ['Rodilla de atrás apoyada (usá un almohadón).', 'Apretá el glúteo de esa pierna.', 'Llevá la cadera adelante sin arquear la espalda.', 'Brazos arriba para estirar más.'],
    errors: ['Arquear la zona lumbar.', 'Rebotar.'],
    easier: 'Sin brazos arriba.',
  },
  'child-pose': {
    name: 'Postura del niño', type: 'time', rest: 10, pose: 'childpose', hl: ['torso'], group: 'Movilidad',
    desc: 'Relaja espalda y hombros y baja las pulsaciones al final.',
    tech: ['De rodillas, sentate sobre los talones.', 'Llevá el pecho al piso con los brazos estirados.', 'Respirá lento y profundo.', 'Soltá los hombros.'],
    errors: ['Forzar si molestan las rodillas.'],
    easier: 'Almohadón entre talones y cola.',
  },
};

const EX_GROUP = {
  pushup: 'Empuje', 'incline-pushup': 'Empuje', 'close-pushup': 'Empuje', pike: 'Empuje',
  squat: 'Piernas', 'reverse-lunge': 'Piernas', 'glute-bridge': 'Piernas', 'calf-raise': 'Piernas',
  'dead-bug': 'Core', plank: 'Core', 'bird-dog': 'Core', 'side-plank': 'Core',
  superman: 'Espalda', 'snow-angel': 'Espalda',
};
for (const [k, g] of Object.entries(EX_GROUP)) if (EXERCISES[k]) EXERCISES[k].group = g;
export const EX_GROUPS = ['Empuje', 'Piernas', 'Core', 'Espalda', 'Cardio', 'Movilidad'];

// ---------------------------------------------------------------------------
// Rutinas. mode 'sets': todas las series de un ejercicio y después el siguiente.
// mode 'circuit': una serie de cada ejercicio por vuelta (rounds vueltas).
// ---------------------------------------------------------------------------
export const SEED_ROUTINES = {
  A: {
    id: 'A', name: 'Fuerza A', day: 2, note: 'Martes', tag: 'Tren superior + piernas', builtin: true,
    items: [
      { ex: 'pushup', sets: 3, min: 8, max: 12 },
      { ex: 'squat', sets: 3, min: 12, max: 12 },
      { ex: 'reverse-lunge', sets: 2, min: 10, max: 10 },
      { ex: 'pike', sets: 2, min: 6, max: 8 },
      { ex: 'glute-bridge', sets: 3, min: 15, max: 15 },
      { ex: 'dead-bug', sets: 2, min: 10, max: 10 },
      { ex: 'plank', sets: 3, secs: 30 },
    ],
  },
  B: {
    id: 'B', name: 'Fuerza B', day: 4, note: 'Jueves', tag: 'Empuje + espalda', builtin: true,
    items: [
      { ex: 'incline-pushup', sets: 3, min: 10, max: 12 },
      { ex: 'close-pushup', sets: 2, min: 6, max: 10 },
      { ex: 'superman', sets: 3, min: 12, max: 12 },
      { ex: 'snow-angel', sets: 3, min: 12, max: 12 },
      { ex: 'bird-dog', sets: 2, min: 10, max: 10 },
      { ex: 'calf-raise', sets: 2, min: 15, max: 15 },
      { ex: 'side-plank', sets: 2, secs: 25 },
    ],
  },
  C: {
    id: 'C', name: 'Fuerza C', day: 6, note: 'Sábado', tag: 'Piernas y potencia', builtin: true,
    items: [
      { ex: 'squat-jump', sets: 3, min: 8, max: 8 },
      { ex: 'bulgarian-squat', sets: 3, min: 8, max: 10 },
      { ex: 'step-up', sets: 2, min: 10, max: 10 },
      { ex: 'single-bridge', sets: 2, min: 12, max: 12 },
      { ex: 'single-calf', sets: 2, min: 12, max: 12 },
      { ex: 'wall-sit', sets: 2, secs: 40 },
      { ex: 'hollow-hold', sets: 2, secs: 20 },
    ],
  },
  X: {
    id: 'X', name: 'Express', note: 'Días con poco tiempo', tag: 'Circuito rápido', builtin: true,
    mode: 'circuit', rounds: 3, rest: 15, roundRest: 45,
    items: [
      { ex: 'jumping-jack', sets: 1, secs: 30 },
      { ex: 'pushup', sets: 1, min: 10, max: 10 },
      { ex: 'squat', sets: 1, min: 15, max: 15 },
      { ex: 'mountain-climber', sets: 1, secs: 30 },
      { ex: 'glute-bridge', sets: 1, min: 15, max: 15 },
      { ex: 'plank', sets: 1, secs: 30 },
    ],
  },
  F: {
    id: 'F', name: 'Fútbol: prevención', note: 'Pretemporada', tag: 'Potencia y lesiones', builtin: true,
    items: [
      { ex: 'squat-jump', sets: 3, min: 6, max: 6 },
      { ex: 'bulgarian-squat', sets: 2, min: 8, max: 8 },
      { ex: 'single-bridge', sets: 2, min: 10, max: 10 },
      { ex: 'single-calf', sets: 2, min: 12, max: 12 },
      { ex: 'side-plank', sets: 2, secs: 30 },
      { ex: 'flutter-kicks', sets: 2, secs: 30 },
    ],
  },
  H: {
    id: 'H', name: 'Cardio HIIT', note: 'Opcional, nunca el mismo día que BJJ', tag: 'Cardio', builtin: true,
    mode: 'circuit', rounds: 3, rest: 20, roundRest: 60,
    items: [
      { ex: 'burpee', sets: 1, min: 8, max: 8 },
      { ex: 'jumping-jack', sets: 1, secs: 30 },
      { ex: 'squat-jump', sets: 1, min: 10, max: 10 },
      { ex: 'mountain-climber', sets: 1, secs: 30 },
    ],
  },
  M: {
    id: 'M', name: 'Movilidad', note: 'Después de BJJ o el domingo', tag: 'Recuperación', builtin: true,
    mode: 'circuit', rounds: 1, rest: 8, roundRest: 0,
    items: [
      { ex: 'cat-cow', sets: 1, min: 10, max: 10 },
      { ex: 'hip-flexor', sets: 1, secs: 30 },
      { ex: 'child-pose', sets: 1, secs: 40 },
      { ex: 'bird-dog', sets: 1, min: 8, max: 8 },
      { ex: 'dead-bug', sets: 1, min: 8, max: 8 },
      { ex: 'glute-bridge', sets: 1, min: 12, max: 12 },
    ],
  },
};
export const ROUTINE_ORDER = ['A', 'B', 'C', 'X', 'F', 'H', 'M'];

// ---------------------------------------------------------------------------
// Hábitos de partida
// freq: daily | days (días específicos) | times (veces por semana)
// link: si un bloque o registro de ese tipo se completa, el hábito se marca solo
// ---------------------------------------------------------------------------
let hid = 0;
const H = (name, cat, freq, opt = {}) => ({ id: `h${String(++hid).padStart(2, '0')}`, name, cat, freq, days: [], times: 3, link: null, active: true, ...opt });
export const SEED_HABITS = [
  H('Fútbol', 'deporte', 'days', { days: [2, 3, 4, 5], link: 'football' }),
  H('Básquet', 'deporte', 'days', { days: [1, 3, 5], link: 'basketball' }),
  H('BJJ', 'deporte', 'days', { days: [3, 4, 5], link: 'bjj' }),
  H('Running', 'deporte', 'days', { days: [1, 6], link: 'run' }),
  H('Calistenia', 'deporte', 'days', { days: [2, 6], link: 'calisthenics' }),
  H('Movilidad', 'deporte', 'times', { times: 2, link: 'mobility' }),
  H('Ir al trabajo (pasantía)', 'trabajo', 'days', { days: [1, 2, 3, 4, 5], link: 'work', active: false }),
  H('Estudiar', 'academia', 'times', { times: 2, link: 'study' }),
  H('Trabajar en mi empresa', 'emprendimiento', 'days', { days: [1, 2, 4], link: 'venture' }),
  H('Avanzar proyectos', 'emprendimiento', 'times', { times: 2 }),
  H('Reunión con mi socio', 'emprendimiento', 'times', { times: 1 }),
  H('Dormir correctamente', 'personal', 'daily', { link: 'sleep' }),
  H('Preparar mis cosas', 'personal', 'days', { days: [0, 1, 2, 3, 4], link: 'prep' }),
  H('Leer', 'personal', 'times', { times: 3, link: 'read' }),
  H('Organizar mi habitación', 'personal', 'times', { times: 2 }),
  H('Tener tiempo libre', 'personal', 'daily'),
  H('Tiempo con familia y amigos', 'personal', 'times', { times: 3 }),
];

// Cómo queda cada hábito enlazado en la rutina v3 (vacaciones con fútbol y básquet).
const V3_TARGET = {
  school: { active: false }, exams: { active: false }, review: { active: false }, preseason: { active: false },
  work: { active: false },
  study: { freq: 'times', times: 2 },
  run: { freq: 'days', days: [1, 6] },
  bjj: { freq: 'days', days: [3, 4, 5] },
  calisthenics: { freq: 'days', days: [2, 6] },
  venture: { freq: 'days', days: [1, 2, 4] },
  football: { freq: 'days', days: [2, 3, 4, 5], active: true },
  basketball: { freq: 'days', days: [1, 3, 5], active: true },
};
const NEW_V3 = {
  football: { id: 'h-fut', name: 'Fútbol', cat: 'deporte' },
  basketball: { id: 'h-bas', name: 'Básquet', cat: 'deporte' },
  work: { id: 'h-work', name: 'Ir al trabajo (pasantía)', cat: 'trabajo', freq: 'days', days: [1, 2, 3, 4, 5] },
};
const DN = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const freqTxt = (h) => (h.freq === 'daily' ? 'todos los días' : h.freq === 'times' ? `${h.times} veces por semana` : [1, 2, 3, 4, 5, 6, 0].filter((d) => h.days.includes(d)).map((d) => DN[d]).join(', '));

/** Ajusta los hábitos a la rutina v3 y describe cada cambio. Devuelve { habits, changes }. */
export function migrateHabits(habits) {
  const out = structuredClone(habits);
  const changes = [];
  for (const [link, tgt] of Object.entries(V3_TARGET)) {
    let list = out.filter((h) => h.link === link);
    if (!list.length && NEW_V3[link]) {
      const h = { freq: 'days', days: [], times: 3, link, active: tgt.active ?? false, ...NEW_V3[link] };
      Object.assign(h, tgt); out.push(h);
      changes.push(h.active ? `Nuevo hábito: “${h.name}” (${freqTxt(h)})` : `Nuevo hábito en pausa: “${h.name}” (lo activás en enero)`);
      continue;
    }
    for (const h of list) {
      const before = { ...h, days: [...(h.days || [])] };
      Object.assign(h, tgt, tgt.days ? { days: [...tgt.days] } : {});
      if (before.active && h.active === false) changes.push(`Pausar “${h.name}”`);
      else if (!before.active && h.active) changes.push(`Activar “${h.name}” (${freqTxt(h)})`);
      else if (h.active && freqTxt(before) !== freqTxt(h)) changes.push(`“${h.name}”: ${freqTxt(h)}`);
    }
  }
  return { habits: out, changes };
}
export const habitsForV2 = migrateHabits;

// ---------------------------------------------------------------------------
// Progresión gradual hacia 5 km (3 sesiones por semana, ritmo conversacional)
// Cada sesión: 5 min caminando de entrada en calor + bloque + 5 min de vuelta a la calma.
// ---------------------------------------------------------------------------
const W = (week, run, walk, reps, label) => ({ week, run, walk, reps, label });
// Fase 2: semanas con sesiones distintas (calidad / rodaje suave).
const reps = (n, a, b) => Array.from({ length: n }, (_, i) => (i < n - 1 ? [a, b] : [a])).flat();
const Q = (label, segs) => ({ kind: 'Calidad', label, segs });
const E = (min, extra = '', tail = []) => ({ kind: 'Suave', label: `Rodaje ${min}′ ${extra || 'a ritmo de charla'}`.trim(), segs: [['run', (min * 60) - tail.reduce((a, [, s]) => a + s, 0), 'Rodaje suave, ritmo de charla'], ...tail] });
const P = (week, sessions) => ({ week, sessions, phase: 2, label: sessions.map((s) => `${s.kind}: ${s.label}`).join(' · ') });
export const RUN_PLAN = [
  W(1, 60, 120, 8, '8 × (1′ trote + 2′ caminata)'),
  W(2, 90, 120, 6, '6 × (1′30″ trote + 2′ caminata)'),
  W(3, 120, 120, 6, '6 × (2′ trote + 2′ caminata)'),
  W(4, 180, 90, 5, '5 × (3′ trote + 1′30″ caminata)'),
  W(5, 240, 90, 4, '4 × (4′ trote + 1′30″ caminata)'),
  W(6, 360, 120, 3, '3 × (6′ trote + 2′ caminata)'),
  W(7, 480, 120, 3, '3 × (8′ trote + 2′ caminata)'),
  W(8, 720, 120, 2, '2 × (12′ trote + 2′ caminata)'),
  W(9, 900, 120, 2, '2 × (15′ trote + 2′ caminata)'),
  W(10, 1200, 0, 1, '20′ de trote continuo'),
  W(11, 1500, 0, 1, '25′ de trote continuo'),
  W(12, 1800, 0, 1, '30′ continuos o 5 km a ritmo cómodo'),
  // Fase 2 · 5K más rápido: 2 sesiones por semana (1.ª calidad con piernas frescas, 2.ª rodaje suave).
  // Volumen bajo a propósito: el fútbol y el básquet ya aportan muchos sprints.
  P(13, [Q('Rodaje 15′ + 6 × 20″ rápidos', [['run', 600, 'Rodaje suave'], ...reps(6, ['fast', 20, 'Rápido, suelto'], ['run', 100, 'Trote suave'])]), E(30)]),
  P(14, [Q('5 × 2′ a ritmo 5K, 2′ trote', reps(5, ['fast', 120, 'Ritmo 5K'], ['run', 120, 'Trote suave'])), E(30)]),
  P(15, [Q('3 × 5′ a ritmo 5K, 2′ trote', reps(3, ['fast', 300, 'Ritmo 5K'], ['run', 120, 'Trote suave'])), E(35)]),
  P(16, [Q('Test 5K: anotá tu tiempo', [['fast', 2400, '5 km parejo · al llegar tocá Siguiente']]), E(25, 'regenerativo')]),
  P(17, [Q('2 × 8′ a ritmo 5K, 3′ trote', reps(2, ['fast', 480, 'Ritmo 5K'], ['run', 180, 'Trote suave'])), E(35, 'con 4 progresivos', [['fast', 20, 'Progresivo'], ['run', 60, 'Trote suave'], ['fast', 20, 'Progresivo'], ['run', 60, 'Trote suave'], ['fast', 20, 'Progresivo'], ['run', 60, 'Trote suave'], ['fast', 20, 'Progresivo']])]),
  P(18, [Q('Test 5K final: compará con la semana 16', [['fast', 2400, '5 km parejo · al llegar tocá Siguiente']]), E(30)]),
];
export const RUN_PHASE1_WEEKS = 12;
export const RUN_SESSIONS_PER_WEEK = 3; // por defecto; la rutina v3 usa 2 (settings.run.perWeek)
export const runPhase = (week) => (week > RUN_PHASE1_WEEKS ? 2 : 1);
export const runPhaseLabel = (week) => (week > RUN_PHASE1_WEEKS ? 'Fase 2 · 5K más rápido' : 'Fase 1 · Llegar a 5K');

/** Etiqueta de la sesión que toca (en la fase 2 alterna calidad / rodaje). */
export function runSessionLabel(week, session = 0) {
  const w = RUN_PLAN[Math.min(Math.max(week, 1), RUN_PLAN.length) - 1];
  if (!w.sessions) return w.label;
  const s = w.sessions[session % w.sessions.length];
  return `${s.kind}: ${s.label}`;
}

export function runIntervals(week, session = 0) {
  const w = RUN_PLAN[Math.min(Math.max(week, 1), RUN_PLAN.length) - 1];
  if (w.sessions) {
    const s = w.sessions[session % w.sessions.length];
    return [
      { t: 'walk', s: 300, label: 'Entrada en calor caminando' },
      ...(s.kind === 'Calidad' ? [{ t: 'run', s: 300, label: 'Trote suave para entrar en calor' }] : []),
      ...s.segs.map(([t, sec, label]) => ({ t, s: sec, label })),
      { t: 'walk', s: 300, label: 'Vuelta a la calma' },
    ];
  }
  const out = [{ t: 'walk', s: 300, label: 'Entrada en calor' }];
  for (let i = 0; i < w.reps; i++) {
    out.push({ t: 'run', s: w.run, label: `Trote ${i + 1}/${w.reps}` });
    if (w.walk && i < w.reps - 1) out.push({ t: 'walk', s: w.walk, label: 'Caminata' });
  }
  out.push({ t: 'walk', s: 300, label: 'Vuelta a la calma' });
  return out;
}

// ---------------------------------------------------------------------------
// Comidas: franjas y sugerencias prácticas (sin restricciones)
// ---------------------------------------------------------------------------
export const MEAL_SLOTS = [
  { id: 'desayuno', name: 'Desayuno', time: '07:00' },
  { id: 'media', name: 'Media mañana', time: '10:10' },
  { id: 'almuerzo', name: 'Almuerzo', time: '12:15' },
  { id: 'merienda', name: 'Merienda', time: '14:30' },
  { id: 'cena', name: 'Cena', time: '19:00' },
];

export const MEAL_IDEAS = {
  desayuno: ['Huevos revueltos, pan y una fruta', 'Avena con leche, banana y maní', 'Tostadas con queso, yogur y fruta', 'Cocido con leche y pan con queso', 'Licuado de leche, banana y avena'],
  media: ['Entre fútbol y BJJ: banana y jugo o bebida deportiva', 'Fruta y yogur', 'Sándwich de queso y tomate', 'Banana y un puñado de maní', 'Chipa y una fruta'],
  almuerzo: ['Arroz, pollo y ensalada', 'Tallarines con carne y verduras', 'Guiso de lentejas o porotos con arroz', 'Mandioca, carne y ensalada', 'Milanesa al horno, puré y ensalada'],
  merienda: ['Leche o cocido con pan y queso', 'Licuado de banana', 'Yogur con cereales y fruta', 'Tostado de jamón y queso', 'Fruta y frutos secos'],
  cena: ['Tortilla de verduras con arroz', 'Pollo o pescado con papas y verduras', 'Wrap de carne con verduras', 'Fideos con pollo', 'Bife con arroz y ensalada'],
};

export const NUTRITION_TIPS = [
  'Comé suficiente: estás creciendo y entrenás más de 15 horas por semana. Quedarte corto baja el rendimiento y la recuperación, y aumenta el riesgo de lesión.',
  'Desayuná al menos una hora antes del fútbol: pan, avena, banana, leche o huevo.',
  'Entre el fútbol y el BJJ tenés 20 minutos: algo rápido y fácil de digerir (banana, jugo, bebida deportiva) y agua.',
  'Una a dos horas antes del básquet, merienda con carbohidratos (pan, fruta, leche). Después, proteína y carbohidrato en la cena.',
  'Con el calor de diciembre, llevá agua a cada entrenamiento y tomá aunque no tengas sed.',
  'Estas son ideas generales, no un plan médico. Para un plan personalizado, consultá con un nutricionista.',
];

// ---------------------------------------------------------------------------
// Recordatorios por defecto (pocos, para no saturar)
// ---------------------------------------------------------------------------
export const DEFAULT_REMINDERS = {
  lead: 5, // minutos de anticipación
  groups: {
    wake: { label: 'Despertar', on: true },
    work: { label: 'Trabajo', on: false },
    school: { label: 'Colegio', on: false },
    study: { label: 'Estudio y repaso', on: true },
    training: { label: 'Entrenamientos (fútbol, básquet, BJJ, running, calistenia)', on: true },
    venture: { label: 'Emprendimiento', on: true },
    prep: { label: 'Preparar el día siguiente', on: true },
    sleep: { label: 'Hora de dormir', on: true },
  },
  meals: { on: false },
  water: { on: false, times: ['09:00', '11:30', '14:00', '16:30', '18:30'] },
  checkin: { on: true, time: '17:00' },
  dailySummary: { on: true, time: '20:15' },
  weeklySummary: { on: false, time: '17:30' },
  tasks: { on: false, time: '19:00' },
  inApp: true,
};

export const KIND_TO_GROUP = {
  wake: 'wake', work: 'work', school: 'school', study: 'study', review: 'study', exams: 'study',
  run: 'training', walk: 'training', calisthenics: 'training', bjj: 'training', football: 'training', basketball: 'training', preseason: 'training', mobility: 'training',
  venture: 'venture', prep: 'prep', goals: 'prep', sleep: 'sleep', disconnect: 'sleep',
};
