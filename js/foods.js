// Calorías y proteína: base de alimentos aproximados y referencia de energía.
// Valores por porción típica, redondeados, tomados de tablas de composición de referencia
// (USDA FoodData Central). Los marcados con est: true son estimaciones de preparaciones
// caseras que varían mucho: se pueden ajustar al registrarlos o con "Mis alimentos".
// El objetivo es comer suficiente para rendir y crecer, no restringir.

const F = (id, name, portion, kcal, prot, cat, est = false) => ({ id, name, portion, kcal, prot, cat, est });

export const FOOD_CATS = ['Desayuno', 'Proteínas', 'Carbohidratos', 'Frutas y verduras', 'Platos', 'Paraguay', 'Snacks y bebidas'];

export const FOOD_DB = [
  // Desayuno y lácteos
  F('huevo', 'Huevo', '1 unidad', 72, 6.3, 'Desayuno'),
  F('huevo-frito', 'Huevo frito', '1 unidad', 90, 6.3, 'Desayuno'),
  F('pan-blanco', 'Pan de molde', '1 rebanada', 67, 2.2, 'Desayuno'),
  F('pan-felipe', 'Pan felipe / francés', '1 unidad (60 g)', 160, 5.4, 'Desayuno'),
  F('avena', 'Avena', '½ taza (40 g)', 150, 5.3, 'Desayuno'),
  F('leche', 'Leche entera', '1 vaso (250 ml)', 152, 8, 'Desayuno'),
  F('leche-desc', 'Leche descremada', '1 vaso (250 ml)', 85, 8.4, 'Desayuno'),
  F('yogur', 'Yogur natural', '1 pote (200 g)', 122, 7, 'Desayuno'),
  F('yogur-bebible', 'Yogur bebible saborizado', '1 vaso (200 ml)', 170, 6, 'Desayuno', true),
  F('queso', 'Queso Paraguay / fresco', '1 feta (30 g)', 90, 5.4, 'Desayuno'),
  F('manteca', 'Manteca', '1 cucharada (14 g)', 100, 0.1, 'Desayuno'),
  F('dulce-leche', 'Dulce de leche', '1 cucharada (20 g)', 63, 1.4, 'Desayuno'),
  F('mani-crema', 'Mantequilla de maní', '1 cucharada (16 g)', 95, 3.5, 'Desayuno'),
  F('granola', 'Granola', '½ taza (60 g)', 280, 6, 'Desayuno', true),
  F('cafe-leche', 'Café o cocido con leche', '1 taza', 80, 4, 'Desayuno', true),
  // Proteínas
  F('pollo', 'Pechuga de pollo', '100 g cocida', 165, 31, 'Proteínas'),
  F('pollo-frito', 'Pollo frito', '1 presa (100 g)', 260, 24, 'Proteínas', true),
  F('carne', 'Carne vacuna magra', '100 g cocida', 230, 27, 'Proteínas'),
  F('carne-molida', 'Carne molida', '100 g cocida', 250, 26, 'Proteínas'),
  F('pescado', 'Pescado blanco', '100 g cocido', 128, 26, 'Proteínas'),
  F('atun', 'Atún en agua', '1 lata (100 g escurrido)', 116, 26, 'Proteínas'),
  F('jamon', 'Jamón cocido', '2 fetas (40 g)', 50, 7, 'Proteínas'),
  F('chorizo', 'Chorizo', '1 unidad (75 g)', 250, 12, 'Proteínas', true),
  F('porotos', 'Porotos cocidos', '1 taza', 225, 15, 'Proteínas'),
  F('lentejas', 'Lentejas cocidas', '1 taza', 230, 18, 'Proteínas'),
  F('whey', 'Proteína en polvo', '1 medida (30 g)', 120, 24, 'Proteínas', true),
  // Carbohidratos
  F('arroz', 'Arroz blanco', '1 taza cocido', 205, 4.3, 'Carbohidratos'),
  F('fideos', 'Fideos', '1 taza cocidos', 220, 8, 'Carbohidratos'),
  F('papa', 'Papa hervida', '1 mediana', 145, 3, 'Carbohidratos'),
  F('pure', 'Puré de papas', '1 taza', 240, 4, 'Carbohidratos', true),
  F('papas-fritas', 'Papas fritas', '1 porción mediana', 340, 4, 'Carbohidratos', true),
  F('batata', 'Batata', '1 mediana', 115, 2, 'Carbohidratos'),
  F('choclo', 'Choclo', '1 mazorca', 90, 3.3, 'Carbohidratos'),
  // Frutas y verduras
  F('banana', 'Banana', '1 mediana', 105, 1.3, 'Frutas y verduras'),
  F('manzana', 'Manzana', '1 mediana', 95, 0.5, 'Frutas y verduras'),
  F('naranja', 'Naranja', '1 mediana', 62, 1.2, 'Frutas y verduras'),
  F('mandarina', 'Mandarina', '1 unidad', 47, 0.7, 'Frutas y verduras'),
  F('sandia', 'Sandía', '1 tajada (280 g)', 85, 1.7, 'Frutas y verduras'),
  F('mango', 'Mango', '1 unidad', 200, 2.8, 'Frutas y verduras'),
  F('ensalada', 'Ensalada verde', '1 plato', 25, 1.5, 'Frutas y verduras'),
  F('aceite', 'Aceite (para la ensalada)', '1 cucharada', 120, 0, 'Frutas y verduras'),
  F('ensalada-frutas', 'Ensalada de frutas', '1 taza', 100, 1, 'Frutas y verduras'),
  // Platos
  F('milanesa', 'Milanesa de carne', '1 unidad', 330, 25, 'Platos', true),
  F('hamburguesa', 'Hamburguesa completa', '1 unidad', 500, 25, 'Platos', true),
  F('pizza', 'Pizza muzzarella', '1 porción', 285, 12, 'Platos'),
  F('tostado', 'Tostado de jamón y queso', '1 unidad', 350, 18, 'Platos', true),
  F('sandwich-pollo', 'Sándwich de pollo', '1 unidad', 400, 25, 'Platos', true),
  F('tallarines', 'Tallarines con salsa y carne', '1 plato', 550, 25, 'Platos', true),
  F('arroz-pollo', 'Arroz con pollo', '1 plato', 450, 25, 'Platos', true),
  F('guiso', 'Guiso de arroz o fideos', '1 plato', 480, 20, 'Platos', true),
  F('empanada', 'Empanada de carne', '1 unidad', 280, 10, 'Platos', true),
  F('asado', 'Asado / costilla', '150 g cocida', 450, 35, 'Platos', true),
  // Paraguay (estimaciones: varían mucho según la receta)
  F('chipa', 'Chipa', '1 unidad mediana', 200, 5, 'Paraguay', true),
  F('sopa-paraguaya', 'Sopa paraguaya', '1 porción', 300, 9, 'Paraguay', true),
  F('mandioca', 'Mandioca hervida', '1 porción (150 g)', 200, 1.5, 'Paraguay', true),
  F('mbeju', 'Mbeju', '1 porción', 320, 8, 'Paraguay', true),
  F('chipa-guazu', 'Chipa guasu', '1 porción', 320, 10, 'Paraguay', true),
  F('bori-bori', 'Bori bori', '1 plato', 380, 22, 'Paraguay', true),
  F('vori-tortilla', 'Tortilla paraguaya', '1 unidad', 200, 7, 'Paraguay', true),
  F('lomito', 'Lomito árabe', '1 unidad', 650, 35, 'Paraguay', true),
  // Snacks y bebidas
  F('mani', 'Maní tostado', '1 puñado (30 g)', 170, 7, 'Snacks y bebidas'),
  F('galletitas', 'Galletitas', '3 unidades (30 g)', 140, 2, 'Snacks y bebidas', true),
  F('barra-cereal', 'Barra de cereal', '1 unidad', 100, 1.5, 'Snacks y bebidas', true),
  F('helado', 'Helado', '1 bocha', 140, 2.5, 'Snacks y bebidas'),
  F('gaseosa', 'Gaseosa', '1 vaso (350 ml)', 147, 0, 'Snacks y bebidas'),
  F('jugo', 'Jugo de naranja', '1 vaso (250 ml)', 110, 1.7, 'Snacks y bebidas'),
  F('licuado', 'Licuado de banana con leche', '1 vaso', 260, 9, 'Snacks y bebidas', true),
  F('isotonica', 'Bebida deportiva', '1 botella (500 ml)', 130, 0, 'Snacks y bebidas'),
  F('terere', 'Tereré / mate', '1 termo', 0, 0, 'Snacks y bebidas'),
];

export const normalize = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function searchFoods(q, list) {
  const n = normalize(q).trim();
  if (!n) return list;
  const words = n.split(/\s+/);
  return list.filter((f) => { const h = normalize(`${f.name} ${f.cat}`); return words.every((w) => h.includes(w)); });
}

// ---------------------------------------------------------------------------
// Referencia de energía: ecuación EER del Institute of Medicine (2005).
// Varones 9–18 años: 88,5 − 61,9 × edad + AF × (26,7 × kg + 903 × m) + 25 (crecimiento).
// Mayores de 18: 662 − 9,53 × edad + AF × (15,91 × kg + 539,6 × m).
// ---------------------------------------------------------------------------
export const ACTIVITY = {
  low: { label: 'Poco activo', teen: 1.13, adult: 1.11, hint: 'Trabajo sentado y poco entrenamiento' },
  active: { label: 'Activo', teen: 1.26, adult: 1.25, hint: 'Entrenás casi todos los días' },
  very: { label: 'Muy activo', teen: 1.42, adult: 1.48, hint: 'Trabajo físico o doble turno de entrenamiento' },
};

export function energyReference({ age, heightCm, kg, activity = 'active' }) {
  if (!age || !heightCm || !kg) return null;
  const a = ACTIVITY[activity] || ACTIVITY.active;
  const m = heightCm / 100;
  const kcal = age <= 18
    ? 88.5 - 61.9 * age + a.teen * (26.7 * kg + 903 * m) + 25
    : 662 - 9.53 * age + a.adult * (15.91 * kg + 539.6 * m);
  return Math.round(kcal / 50) * 50;
}

/** Proteína de referencia para adolescentes deportistas: ~1,3–1,8 g/kg/día. */
export const proteinReference = (kg) => (kg ? { min: Math.round(kg * 1.3), max: Math.round(kg * 1.8) } : null);
