# PROJECT 5K — Personal Life Performance System

**Build yourself, every day.**

Aplicación web progresiva (PWA) para iPhone: plan diario, entrenamiento (calistenia, running hacia 5 km, BJJ), recuperación y sueño, alimentación, hábitos, control semanal e informe con propuestas que solo se aplican con tu aprobación.

Costo total: **$0**. Sin servidores, sin cuentas, sin suscripciones.

---

## Novedades v3 (verano, hasta la pasantía de enero)

- **Rutina de verano**: fútbol martes a viernes 08–10, BJJ miércoles, jueves y viernes 10:30–11:30, básquet lunes, miércoles y viernes 15:30–18. Sin trabajo. Running lunes 07:00 y sábado 08:00, calistenia martes (A) y sábado (B), movilidad martes, jueves y domingo, domingo de descanso. Se aplica con aprobación desde **Novedades**; la rutina anterior queda guardada para volver cuando empiece la pasantía.
- **Fútbol y básquet** con registro propio (`openSportForm` en `js/quicklog.js`): tipo de sesión, duración, esfuerzo 1–10, rendimiento, fatiga y estadísticas (goles, asistencias, puntos, rebotes). Suman a la carga semanal.
- **Running, fase 2 · 5K más rápido** (semanas 13–18 de `RUN_PLAN`): 2 sesiones por semana, la primera de calidad (lunes, con piernas frescas) y la segunda rodaje suave (sábado), con tests de 5K en las semanas 16 y 18. El reproductor guiado agrega tramos "rápido" con avisos de voz. Se muestra el mejor 5K y un objetivo.
- **¿Corro hoy?** (`runAdvice` en `js/load.js`): según el plan del día, las horas de fútbol/básquet/BJJ, el readiness y la carga aguda/crónica, propone la sesión del plan, trote suave, caminata o descanso.
- **Mi semana** (`#/semana`): agenda tipo Gantt de 06 a 24 h, horas de deporte por semana, sueño planificado y días más exigentes.
- **Agua y combustible**: el objetivo de vasos sube 1 cada 45 min de deporte planificado; en días de 2 o más sesiones, una guía de qué comer y cuándo.
- **Mapa de constancia** de 12 semanas (Progreso → Semana) y cuenta regresiva a la pasantía (desde 3 semanas antes).
- **Historial de planes** (`planHistory`): los días anteriores a un cambio de rutina se siguen leyendo con el plan que regía entonces, así el cumplimiento histórico no se rompe.

## Novedades v2

- **Rutina nueva**: trabajo L–V 8–16, running todos los días 06–07 (martes, jueves y sábado sesión del plan 5K; el resto trote suave), BJJ lunes, miércoles y viernes 17–18, calistenia martes (A), jueves (B) y sábado (C). Se aplica solo con aprobación desde la pantalla **Novedades**, y se puede volver a la anterior desde Plan semanal.
- **Ajustes según tu historial** (`js/coach.js`): lee sueño, running y calistenia y propone cambios concretos (semana del plan 5K, progresiones y variantes) que se aprueban uno por uno.
- **Calorías y proteína** (`js/foods.js`): base de alimentos aproximados por porción (tablas USDA; los marcados con * son estimaciones caseras), "Mis alimentos", recientes y búsqueda. Referencia de energía con la ecuación EER del Institute of Medicine para adolescentes; proteína de referencia 1,3–1,8 g/kg. Sin déficits ni alertas por "pasarse": solo avisa si te quedás muy corto. Se puede apagar.
- **Calistenia**: 31 ejercicios con figura animada, 7 rutinas (Fuerza A/B/C, Express en circuito, Prevención fútbol, Cardio HIIT, Movilidad), creador de rutinas y biblioteca. El reproductor soporta circuitos y celebra récords.
- **Pretemporada de fútbol**: días y horario configurables (o "hora a confirmar"), registro de sesiones con tipo, duración e intensidad.
- **Carga y readiness** (`js/load.js`): carga = minutos × esfuerzo percibido; relación aguda/crónica con zonas; readiness diario a partir de sueño, energía, fatiga, dolor y la carga de ayer.
- **Más rápido y animado**: tarjeta "Ahora", deslizar para completar, números y anillos animados, confeti, gráficas que se dibujan.

La base de datos pasa a la versión 2 (nuevo almacén `foodlog`). Las copias de la v1 se importan igual.

## 1. Arquitectura (y por qué)

| Pieza | Elección | Motivo |
|---|---|---|
| Interfaz | HTML + CSS + JavaScript modular (ES modules) | Sin compilación ni dependencias: se sube tal cual a GitHub Pages y es fácil de mantener. |
| Hosting | GitHub Pages | Gratis, con HTTPS incluido (obligatorio para PWA). |
| Offline | Service worker (`sw.js`) | Toda la app queda guardada en el iPhone y funciona sin conexión. |
| Datos | IndexedDB | Historial completo en el dispositivo (incluye fotos de comidas). |
| Configuración | localStorage | Perfil, objetivos, tema y recordatorios. |
| Gráficas | SVG propio (`js/charts.js`) | ~5 KB en vez de ~200 KB de Chart.js, sin red y con el estilo de la app. |
| Ilustraciones | Figuras SVG animadas (`js/figures.js`) | Cada ejercicio muestra el movimiento, offline. |
| Copias | Exportar/Importar JSON | Guardalas en iCloud Drive (gratis). |

Datos personales (edad, altura, peso) **no están en el código**: se cargan en el primer uso. El repositorio público solo contiene la app.

---

## 2. Publicar gratis en GitHub Pages

1. Creá una cuenta en <https://github.com> (gratis).
2. Botón **New repository** → nombre `project5k` → **Public** → *Create repository*.
   (Pages gratis requiere repositorio público. Tus datos no se suben nunca: viven en el iPhone.)
3. En el repo vacío: **uploading an existing file** → arrastrá **todo el contenido** de esta carpeta (`index.html`, `sw.js`, `manifest.webmanifest`, `css/`, `js/`, `icons/`) → *Commit changes*.
4. **Settings → Pages** → *Source: Deploy from a branch* → Branch `main`, carpeta `/ (root)` → *Save*.
5. En 1–2 minutos la app queda en `https://TU-USUARIO.github.io/project5k/` con HTTPS.

No hace falta dominio propio. Si algún día querés uno, Pages lo admite, pero no es necesario.

### Instalar en el iPhone
1. Abrí la URL en **Safari**.
2. **Compartir** → **Añadir a pantalla de inicio** → *Añadir*.
3. Abrí siempre desde el ícono **5K** (pantalla completa, offline).

> Safari y la app instalada tienen almacenamiento separado. Usá siempre el ícono.

### Publicar una actualización
1. Subí los archivos modificados al repo.
2. En `sw.js`, cambiá `VERSION` (por ejemplo `p5k-v1.0.1`). Sin esto, el iPhone sigue usando la versión guardada.
3. Al abrir la app aparece “Hay una versión nueva → Actualizar”.

### Probar en la computadora
```bash
cd project5k
python3 -m http.server 8080
# abrir http://localhost:8080
```

---

## 3. Recordatorios (gratis y reales)

iOS no permite que una web programe notificaciones con la app cerrada sin un servidor de push. La solución gratuita:

- **Más → Recordatorios → Agregar al calendario** genera un `.ics` con tus horarios (salen del plan semanal) y alarmas. Importalo en un calendario llamado *PROJECT 5K*: el Calendario de iOS te avisa aunque la app esté cerrada.
- Si cambiás el plan, borrá ese calendario y volvé a generarlo.
- Además, con la app abierta hay avisos dentro de la app (notificación del sistema si concedés permiso; requiere iOS 16.4+ y la app instalada).

---

## 4. Xiaomi Smart Band → Apple Health → PROJECT 5K

No existe API pública de Xiaomi ni conexión Bluetooth desde una web. El camino real:

1. **Mi Fitness** → Perfil → Datos de terceros → **Salud**: activá sueño, pasos, frecuencia cardíaca, entrenamientos y peso.
2. Creá el Atajo **“P5K Salud”** (instrucciones paso a paso dentro de la app, en *Más → Apple Health y Xiaomi*). El Atajo arma este texto y lo copia al portapapeles:

```
P5K
fecha: 2026-11-05
pasos: 8432
sueno_min: 495
fc_reposo: 58
fc_media: 72
distancia_km: 6,1
kcal_activas: 420
peso_kg: 96,8
```

3. En PROJECT 5K: **Pegar datos del Atajo** → revisás → *Guardar*. Cada dato queda marcado como **Apple Health**; lo que cargues a mano queda como **Manual**.

El lector acepta coma o punto decimal, separador de miles, y el sueño en minutos, segundos, horas, `7:30` o `7 h 30 min`. Las líneas faltantes se ignoran.

---

## 5. Copias de seguridad

**Más → Datos y copias → Exportar copia**. Guardala en *Archivos → iCloud Drive*. La app te recuerda hacerla si pasó más de una semana. *Importar* permite reemplazar todo o combinar.

---

## 6. Limitaciones reales

- Los datos viven solo en ese iPhone; no hay sincronización entre dispositivos.
- Sin push con la app cerrada (se resuelve con el calendario `.ics`).
- La importación de Apple Health es manual (un Atajo + un toque); una app nativa podría automatizarla, pero requiere cuenta paga de Apple Developer.
- Con la pantalla bloqueada, iOS pausa el JavaScript: los avisos de voz del running se pausan (el tiempo se recalcula al volver). La app intenta mantener la pantalla encendida.

---

## 7. Estructura

```
index.html              Shell de la app y metadatos iOS
manifest.webmanifest    Instalación PWA
sw.js                   Offline + actualizaciones
css/app.css             Sistema de diseño (oscuro/claro)
js/app.js               Arranque, rutas, onboarding
js/db.js                IndexedDB
js/store.js             Plan del día, progreso, hábitos, recuperación, plan 5K
js/seed.js              Plan semanal, ejercicios, rutinas, hábitos, plan 5K, ideas de comidas
js/insights.js          Informe semanal y propuestas
js/figures.js           Ilustraciones animadas de ejercicios
js/charts.js            Gráficas SVG
js/quicklog.js          Registro rápido (peso, sueño, running, BJJ, comidas…)
js/reminders.js         Calendario .ics y avisos en la app
js/health.js            Lector del Atajo de Apple Health
js/backup.js            Copias, datos demo, borrado
js/views/*.js           Pantallas
icons/                  Ícono, favicon y pantallas de inicio de iOS
```

Las recomendaciones de la app son orientativas y no reemplazan consejo médico o nutricional profesional.
