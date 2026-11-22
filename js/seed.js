// Datos iniciales: planificación semanal, ejercicios, rutinas, hábitos,
// plan progresivo de 5 km e ideas de comidas. Nada de esto es personal:
// peso, edad y altura se cargan en el dispositivo durante el onboarding.

// ---------------------------------------------------------------------------
// Planificación semanal v2 (temporada de trabajo). Editable desde la app.
// ---------------------------------------------------------------------------
export const PLAN_VERSION = 2;

const PLAN_TEXT = {
  1: `LUNES — CORRER + TRABAJO + BJJ
05:30 | Despertar
06:00-07:00 | Running suave
07:00-07:40 | Ducha y desayuno
08:00-16:00 | Trabajo
12:00-12:40 | Almuerzo
16:15-16:45 | Merienda y descanso
17:00-18:00 | BJJ
18:10-18:40 | Recuperación y ducha
19:00-19:45 | Cena
20:00-20:30 | Preparar el día siguiente
21:00 | Desconexión
21:30 | Dormir`,
  2: `MARTES — CORRER + TRABAJO + CALISTENIA
05:30 | Despertar
06:00-07:00 | Running · plan 5K
07:00-07:40 | Ducha y desayuno
08:00-16:00 | Trabajo
12:00-12:40 | Almuerzo
16:15-16:45 | Merienda y descanso
17:00-17:45 | Calistenia A
17:45-18:15 | Recuperación
18:15-19:00 | Tiempo libre
19:00-19:45 | Cena
20:00-20:30 | Preparar el día siguiente
21:00 | Desconexión
21:30 | Dormir`,
  3: `MIÉRCOLES — CORRER + TRABAJO + BJJ
05:30 | Despertar
06:00-07:00 | Running suave
07:00-07:40 | Ducha y desayuno
08:00-16:00 | Trabajo
12:00-12:40 | Almuerzo
16:15-16:45 | Merienda y descanso
17:00-18:00 | BJJ
18:10-18:40 | Recuperación y ducha
19:00-19:45 | Cena
20:00-20:30 | Preparar el día siguiente
21:00 | Desconexión
21:30 | Dormir`,
  4: `JUEVES — CORRER + TRABAJO + CALISTENIA
05:30 | Despertar
06:00-07:00 | Running · plan 5K
07:00-07:40 | Ducha y desayuno
08:00-16:00 | Trabajo
12:00-12:40 | Almuerzo
16:15-16:45 | Merienda y descanso
17:00-17:45 | Calistenia B
17:45-18:15 | Recuperación
18:15-19:00 | Tiempo libre
19:00-19:45 | Cena
20:00-20:30 | Preparar el día siguiente
21:00 | Desconexión
21:30 | Dormir`,
  5: `VIERNES — CORRER + TRABAJO + BJJ
05:30 | Despertar
06:00-07:00 | Running suave
07:00-07:40 | Ducha y desayuno
08:00-16:00 | Trabajo
12:00-12:40 | Almuerzo
16:15-16:45 | Merienda y descanso
17:00-18:00 | BJJ
18:10-18:40 | Recuperación y ducha
19:00-19:45 | Cena
19:45-21:00 | Tiempo libre
21:30 | Dormir`,
  6: `SÁBADO — CORRER + PIERNAS + EMPRENDIMIENTO
05:30 | Despertar
06:00-07:00 | Running · plan 5K
07:00-08:00 | Ducha y desayuno
09:00-09:45 | Calistenia C
10:00-12:00 | Emprendimiento
12:30-13:30 | Almuerzo
13:30-18:00 | Amigos, familia y ocio
19:00-19:45 | Cena
21:30 | Dormir`,
  0: `DOMINGO — RECUPERACIÓN Y PLANIFICACIÓN
05:30 | Despertar
06:00-07:00 | Trote regenerativo o caminata
07:00-08:00 | Ducha y desayuno
09:00-09:20 | Movilidad
12:30 | Almuerzo
14:00-17:00 | Familia, amigos y ocio
17:00-17:30 | Revisar objetivos
19:00 | Cena
20:30 | Preparar lunes
21:30 | Dormir`,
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
  if (/pretemporada|f[úu]tbol/.test(t)) return r('deporte', 'preseason', true);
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
  if (/desayuno|almuerzo|merienda|cena/.test(t)) return r('comida', 'meal', false);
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
        return { id: `v2d${wd}-${String(i).padStart(2, '0')}`, start, end, title, ...classify(title) };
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
  run: 'Running', walk: 'Caminata', calisthenics: 'Calistenia', bjj: 'BJJ', preseason: 'Pretemporada', mobility: 'Movilidad', recovery: 'Recuperación',
  venture: 'Emprendimiento', goals: 'Revisar objetivos', prep: 'Preparar día siguiente', read: 'Lectura',
  meal: 'Comida', sleep: 'Dormir', wake: 'Despertar', disconnect: 'Desconexión', free: 'Libre / descanso',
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
  H('Ir al trabajo', 'trabajo', 'days', { days: [1, 2, 3, 4, 5], link: 'work' }),
  H('Running', 'deporte', 'daily', { link: 'run' }),
  H('BJJ', 'deporte', 'days', { days: [1, 3, 5], link: 'bjj' }),
  H('Calistenia', 'deporte', 'days', { days: [2, 4, 6], link: 'calisthenics' }),
  H('Pretemporada', 'deporte', 'times', { times: 3, link: 'preseason', active: false }),
  H('Movilidad', 'deporte', 'times', { times: 2, link: 'mobility' }),
  H('Estudiar', 'academia', 'times', { times: 2, link: 'study' }),
  H('Trabajar en mi empresa', 'emprendimiento', 'days', { days: [6], link: 'venture' }),
  H('Avanzar proyectos', 'emprendimiento', 'times', { times: 2 }),
  H('Reunión con mi socio', 'emprendimiento', 'times', { times: 1 }),
  H('Dormir correctamente', 'personal', 'daily', { link: 'sleep' }),
  H('Preparar mis cosas', 'personal', 'days', { days: [0, 1, 2, 3, 4], link: 'prep' }),
  H('Leer', 'personal', 'times', { times: 3, link: 'read' }),
  H('Organizar mi habitación', 'personal', 'times', { times: 2 }),
  H('Tener tiempo libre', 'personal', 'daily'),
  H('Tiempo con familia y amigos', 'personal', 'times', { times: 3 }),
];

/** Ajustes de hábitos que propone la v2 a quien ya usaba la app. Devuelve { habits, changes }. */
export function habitsForV2(habits) {
  const out = structuredClone(habits);
  const changes = [];
  const byLink = (l) => out.filter((h) => h.link === l);
  for (const h of [...byLink('school'), ...byLink('exams'), ...byLink('review')]) {
    if (h.active) { h.active = false; changes.push(`Pausar “${h.name}” (vacaciones)`); }
  }
  for (const h of byLink('study')) if (h.freq !== 'times' || h.times !== 2) { h.freq = 'times'; h.times = 2; changes.push(`“${h.name}”: 2 veces por semana`); }
  for (const h of byLink('run')) if (h.freq !== 'daily') { h.freq = 'daily'; changes.push(`“${h.name}”: todos los días`); }
  for (const h of byLink('calisthenics')) if (h.freq !== 'days' || h.days.join() !== '2,4,6') { h.freq = 'days'; h.days = [2, 4, 6]; changes.push(`“${h.name}”: martes, jueves y sábado`); }
  for (const h of byLink('bjj')) if (h.freq !== 'days' || h.days.join() !== '1,3,5') { h.freq = 'days'; h.days = [1, 3, 5]; changes.push(`“${h.name}”: lunes, miércoles y viernes`); }
  for (const h of byLink('venture')) if (h.freq !== 'days' || h.days.join() !== '6') { h.freq = 'days'; h.days = [6]; changes.push(`“${h.name}”: sábados`); }
  if (!byLink('work').length) { out.unshift({ id: 'h-work', name: 'Ir al trabajo', cat: 'trabajo', freq: 'days', days: [1, 2, 3, 4, 5], times: 3, link: 'work', active: true }); changes.push('Nuevo hábito: “Ir al trabajo” (L–V)'); }
  if (!byLink('preseason').length) { out.push({ id: 'h-pre', name: 'Pretemporada', cat: 'deporte', freq: 'times', days: [], times: 3, link: 'preseason', active: false }); changes.push('Nuevo hábito: “Pretemporada” (se activa al cargar los días)'); }
  return { habits: out, changes };
}

// ---------------------------------------------------------------------------
// Progresión gradual hacia 5 km (3 sesiones por semana, ritmo conversacional)
// Cada sesión: 5 min caminando de entrada en calor + bloque + 5 min de vuelta a la calma.
// ---------------------------------------------------------------------------
const W = (week, run, walk, reps, label) => ({ week, run, walk, reps, label });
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
];
export const RUN_SESSIONS_PER_WEEK = 3;

export function runIntervals(week) {
  const w = RUN_PLAN[Math.min(Math.max(week, 1), RUN_PLAN.length) - 1];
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
  { id: 'desayuno', name: 'Desayuno', time: '07:10' },
  { id: 'media', name: 'Media mañana', time: '10:00' },
  { id: 'almuerzo', name: 'Almuerzo', time: '12:00' },
  { id: 'merienda', name: 'Merienda', time: '16:15' },
  { id: 'cena', name: 'Cena', time: '19:00' },
];

export const MEAL_IDEAS = {
  desayuno: ['Huevos revueltos, pan y una fruta', 'Avena con leche, banana y maní', 'Tostadas con queso, yogur y fruta', 'Cocido con leche y pan con queso', 'Licuado de leche, banana y avena'],
  media: ['Fruta y yogur', 'Sándwich de queso y tomate', 'Banana y un puñado de maní', 'Chipa y una fruta', 'Galletitas de avena y leche'],
  almuerzo: ['Arroz, pollo y ensalada', 'Tallarines con carne y verduras', 'Guiso de lentejas o porotos con arroz', 'Mandioca, carne y ensalada', 'Milanesa al horno, puré y ensalada'],
  merienda: ['Leche o cocido con pan y queso', 'Licuado de banana', 'Yogur con cereales y fruta', 'Tostado de jamón y queso', 'Fruta y frutos secos'],
  cena: ['Tortilla de verduras con arroz', 'Pollo o pescado con papas y verduras', 'Wrap de carne con verduras', 'Fideos con pollo', 'Bife con arroz y ensalada'],
};

export const NUTRITION_TIPS = [
  'Comé suficiente: estás creciendo, trabajás y entrenás todos los días. Quedarte corto baja el rendimiento y la recuperación.',
  'Antes de correr a las 6, algo rápido si te cae bien (banana, pan, un vaso de leche) y el desayuno completo después.',
  'Después de BJJ, calistenia o pretemporada sumá proteína (huevo, carne, pollo, leche, porotos) y carbohidrato (arroz, mandioca, pan, fruta).',
  'Llevá agua y una colación al trabajo; tomá más los días de calor y de entrenamiento.',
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
    training: { label: 'Entrenamientos (running, calistenia, BJJ, pretemporada)', on: true },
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
  run: 'training', walk: 'training', calisthenics: 'training', bjj: 'training', preseason: 'training', mobility: 'training',
  venture: 'venture', prep: 'prep', goals: 'prep', sleep: 'sleep', disconnect: 'sleep',
};
