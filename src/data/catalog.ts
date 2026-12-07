import type {
  BazaTypeId,
  BossDefinition,
  BossId,
  ConsumableDefinition,
  ConsumableId,
  JokerDefinition,
  JokerId,
  Rank,
  SkipTagDefinition,
  SkipTagId,
  StarterDeckDefinition,
  StarterDeckId,
  Suit,
  VoucherDefinition,
  VoucherId,
} from '../types';

export const SUITS: Suit[] = ['oros', 'copas', 'espadas', 'bastos'];

export const RANKS: Rank[] = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

export const SUIT_NAMES: Record<Suit, string> = {
  oros: 'Oros',
  copas: 'Copas',
  espadas: 'Espadas',
  bastos: 'Bastos',
};

export const RANK_NAMES: Record<Rank, string> = {
  1: 'As',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  10: 'Sota',
  11: 'Caballo',
  12: 'Rey',
};

export const RANK_SHORT: Record<Rank, string> = {
  1: 'A',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  10: '10',
  11: '11',
  12: '12',
};

// As > Tres > Rey > Caballo > Sota > 7 > 6 > 5 > 4 > 2
export const RANK_STRENGTH: Record<Rank, number> = {
  1: 10,
  3: 9,
  12: 8,
  11: 7,
  10: 6,
  7: 5,
  6: 4,
  5: 3,
  4: 2,
  2: 1,
};

// As=25, Tres=20, Rey=12, Caballo=10, Sota=8, 7..2 = valor numérico
export const RANK_BASE_CHIPS: Record<Rank, number> = {
  1: 25,
  3: 20,
  12: 12,
  11: 10,
  10: 8,
  7: 7,
  6: 6,
  5: 5,
  4: 4,
  2: 2,
};

export const ASCENSO_ORDER: Rank[] = [2, 4, 5, 6, 7, 10, 11, 12, 3, 1];

export interface BazaTypeInfo {
  id: BazaTypeId;
  name: string;
  baseChips: number;
  baseMult: number;
  chipsPerLevel: number;
  multPerLevel: number;
  description: string;
}

export const BAZA_TYPES: Record<BazaTypeId, BazaTypeInfo> = {
  blanca: {
    id: 'blanca',
    name: 'Baza Blanca',
    baseChips: 20,
    baseMult: 4,
    chipsPerLevel: 15,
    multPerLevel: 1,
    description: 'Ganar sin fallo usando cartas numéricas del 2 al 7.',
  },
  figuras: {
    id: 'figuras',
    name: 'Baza de Figuras',
    baseChips: 30,
    baseMult: 2,
    chipsPerLevel: 15,
    multPerLevel: 1,
    description: 'Ganar la baza con Sota (10), Caballo (11) o Rey (12).',
  },
  brisca: {
    id: 'brisca',
    name: 'Baza Brisca',
    baseChips: 45,
    baseMult: 3,
    chipsPerLevel: 15,
    multPerLevel: 1,
    description: 'Ganar la baza usando un As o un Tres.',
  },
  fallo: {
    id: 'fallo',
    name: 'Fallo / Corte',
    baseChips: 35,
    baseMult: 3,
    chipsPerLevel: 15,
    multPerLevel: 1,
    description: 'Ganar con carta de Triunfo cuando el rival salió de otro palo.',
  },
  arrastre: {
    id: 'arrastre',
    name: 'Baza de Arrastre',
    baseChips: 50,
    baseMult: 4,
    chipsPerLevel: 20,
    multPerLevel: 2,
    description: 'Ganar con 0 cartas en el mazo (otorga x1.5 Mult automático y sinergia).',
  },
};

export const JOKER_CATALOG: Record<JokerId, JokerDefinition> = {
  el_abuelo: {
    id: 'el_abuelo',
    name: 'El Abuelo',
    rarity: 'Común',
    cost: 4,
    description: '+5 Mult en todas las bazas ganadas.',
    shortHint: '+5 Mult',
  },
  siete_muestra: {
    id: 'siete_muestra',
    name: 'El Siete de la Muestra',
    rarity: 'Poco Común',
    cost: 6,
    description: 'Gana +6 Mult permanente cada vez que intercambias el 7 por la Muestra.',
    shortHint: '+6 Mult / cambio de 7',
  },
  las_cuarenta: {
    id: 'las_cuarenta',
    name: 'Las Cuarenta',
    rarity: 'Raro',
    cost: 8,
    description: 'x3 Mult si ganas una baza conservando en mano Rey y Caballo de triunfo.',
    shortHint: 'x3 Mult con 40 en mano',
  },
  fiebre_oro: {
    id: 'fiebre_oro',
    name: 'Fiebre del Oro',
    rarity: 'Común',
    cost: 5,
    description: '+25 Fichas y +1 Doblón por cada carta de Oros en la baza ganada.',
    shortHint: '+25 Fichas, +1 Doblón / Oros',
  },
  matagigantes: {
    id: 'matagigantes',
    name: 'Matagigantes',
    rarity: 'Raro',
    cost: 8,
    description: 'Si ganas con un 2 frente a un As o un Tres, reactiva 3 veces los efectos de ambas cartas.',
    shortHint: '2 vs As/3 reactiva x3',
  },
  el_tahur: {
    id: 'el_tahur',
    name: 'El Tahúr',
    rarity: 'Poco Común',
    cost: 6,
    description: '1 de cada 3 veces otorga x3 Mult; 1 de cada 6 veces destruye tu carta jugada tras puntuar.',
    shortHint: '1/3 x3 Mult · 1/6 destruye',
  },
  borracho_taberna: {
    id: 'borracho_taberna',
    name: 'Borracho de Taberna',
    rarity: 'Común',
    cost: 4,
    description: '+18 Mult si tienes 0 Doblones (o menos).',
    shortHint: '+18 Mult con ≤ 0 Doblones',
  },
  carta_blanca: {
    id: 'carta_blanca',
    name: 'Carta Blanca',
    rarity: 'Común',
    cost: 4,
    description: '+30 Fichas por cada carta del 2 al 7 presente en la baza ganada.',
    shortHint: '+30 Fichas / carta 2-7',
  },
  el_espadachin: {
    id: 'el_espadachin',
    name: 'El Espadachín',
    rarity: 'Común',
    cost: 5,
    description: 'Cada carta de Espadas puntuada otorga +8 Mult.',
    shortHint: '+8 Mult / Espadas',
  },
  copas_llenas: {
    id: 'copas_llenas',
    name: 'Copas Llenas',
    rarity: 'Poco Común',
    cost: 6,
    description: 'Cada carta de Copas puntuada gana +8 Fichas permanentes en su carta para el resto de la run.',
    shortHint: '+8 Fichas perm. / Copas',
  },
  bastos_pesados: {
    id: 'bastos_pesados',
    name: 'Bastos Pesados',
    rarity: 'Común',
    cost: 4,
    description: 'Las cartas de Bastos otorgan +45 Fichas, pero -1 Mult (el Mult nunca baja de 1).',
    shortHint: '+45 Fichas, -1 Mult / Bastos',
  },
  la_cartomante: {
    id: 'la_cartomante',
    name: 'La Cartomante',
    rarity: 'Poco Común',
    cost: 6,
    description: 'Crea 1 carta de Conjuro aleatoria al derrotar a una Ciega Jefe (si hay hueco libre).',
    shortHint: 'Conjuro gratis tras Jefe',
  },
  el_prestamista: {
    id: 'el_prestamista',
    name: 'El Prestamista',
    rarity: 'Raro',
    cost: 7,
    description: 'Permite saldo negativo hasta -15 Doblones. Otorga x1.5 Mult mientras estés en números rojos.',
    shortHint: 'Deuda -15 · x1.5 Mult',
  },
  puro_arrastre: {
    id: 'puro_arrastre',
    name: 'Puro Arrastre',
    rarity: 'Poco Común',
    cost: 6,
    description: 'Gana +0.25x Mult permanente por cada baza ganada en fase de Arrastre.',
    shortHint: '+0.25x Mult / Arrastre',
  },
  rey_mesa: {
    id: 'rey_mesa',
    name: 'El Rey de la Mesa',
    rarity: 'Raro',
    cost: 8,
    description: 'Cada Rey que mantengas en la mano al ganar una baza otorga x1.5 Mult.',
    shortHint: 'x1.5 Mult / Rey en mano',
  },
  as_manga: {
    id: 'as_manga',
    name: 'As en la Manga',
    rarity: 'Raro',
    cost: 8,
    description: 'Si ganas la última baza de la ronda (0 cartas en mano y 0 en mazo), aplica x4 Mult.',
    shortHint: 'x4 Mult en última baza',
  },
  doble_triunfo: {
    id: 'doble_triunfo',
    name: 'Doble Triunfo',
    rarity: 'Legendario',
    cost: 12,
    description: 'Tanto el palo de la Muestra como los Oros cuentan como Triunfo simultáneamente.',
    shortHint: 'Muestra + Oros = Triunfo',
  },
  croupier_corrupto: {
    id: 'croupier_corrupto',
    name: 'Croupier Corrupto',
    rarity: 'Poco Común',
    cost: 6,
    description: '+3 Mult permanente por cada carta que quede sin robar en el mazo al superar el objetivo.',
    shortHint: '+3 Mult / carta al superar',
  },
  coleccionista: {
    id: 'coleccionista',
    name: 'Coleccionista',
    rarity: 'Poco Común',
    cost: 6,
    description: '+4 Mult por cada carta mejorada o con sello en tu baraja completa.',
    shortHint: '+4 Mult / carta mejorada',
  },
  leyenda_meson: {
    id: 'leyenda_meson',
    name: 'Leyenda del Mesón',
    rarity: 'Legendario',
    cost: 14,
    description: 'Reactiva todas las cartas puntuadas 1 vez adicional por cada Parroquiano que poseas.',
    shortHint: 'Reactiva por Parroquiano',
  },
  el_mesonero: {
    id: 'el_mesonero',
    name: 'Racha del Mesonero',
    rarity: 'Poco Común',
    cost: 6,
    description: 'Gana +4 Mult acumulativo por cada baza ganada seguida; si pierdes una baza vuelve a 0.',
    shortHint: '+4 Mult / baza seguida',
  },
  el_imitador: {
    id: 'el_imitador',
    name: 'El Imitador',
    rarity: 'Raro',
    cost: 10,
    description: 'Copia la habilidad del Parroquiano situado inmediatamente a su derecha.',
    shortHint: 'Copia al Parroquiano derecho',
  },
  rey_loco: {
    id: 'rey_loco',
    name: 'El Rey Loco',
    rarity: 'Raro',
    cost: 9,
    description: 'Al ganar con Rey (12) o Caballo (11), suma +25 Fichas extra y aplica x1.5 Mult.',
    shortHint: 'Figuras: +25F y x1.5 Mult',
  },
  todo_al_rojo: {
    id: 'todo_al_rojo',
    name: 'Todo al Rojo',
    rarity: 'Poco Común',
    cost: 6,
    description: 'Cada carta de Oros o Copas puntuada da +10 Mult; Espadas y Bastos restan -15 Fichas.',
    shortHint: '+10M Oros/Copas · -15F resto',
  },
  furia_tablero: {
    id: 'furia_tablero',
    name: 'Furia del Tablero',
    rarity: 'Raro',
    cost: 8,
    description: 'Gana +0.5x Mult permanente cada vez que se rompe Cristal o destruyes una carta.',
    shortHint: '+0.5x Mult / carta rota',
  },
  el_cantaor: {
    id: 'el_cantaor',
    name: 'El Cantaor',
    rarity: 'Poco Común',
    cost: 7,
    description: 'Los cantes valen el doble y este Parroquiano gana +10 Mult (40) o +5 Mult (20) permanente.',
    shortHint: 'Cantes x2 · +Mult perm.',
  },
  caos_mazo: {
    id: 'caos_mazo',
    name: 'Caos del Mazo',
    rarity: 'Legendario',
    cost: 13,
    description: 'Si tienes >40 cartas en baraja, x2.5 Mult. Al ganar con carta mejorada, añade una copia mejorada de la rival.',
    shortHint: 'x2.5M (+40 cartas) · Clona rival',
  },
  mano_fantasma: {
    id: 'mano_fantasma',
    name: 'Mano Fantasma',
    rarity: 'Legendario',
    cost: 14,
    description: 'Todas las cartas en tu mano activan sus Materiales y Sellos (Oro, Cristal, Nacarada, Acero, Rojo) al ganar.',
    shortHint: 'Activa mejoras de tu mano',
  },
};

export const ALL_JOKER_IDS = Object.keys(JOKER_CATALOG) as JokerId[];

export const CONSUMABLE_CATALOG: Record<ConsumableId, ConsumableDefinition> = {
  // 8 Conjuros
  el_alquimista: {
    id: 'el_alquimista',
    name: 'El Alquimista',
    category: 'conjuro',
    cost: 3,
    targetCount: 2,
    description: 'Cambia hasta 2 cartas seleccionadas de la mano al palo de la Muestra.',
  },
  toque_midas: {
    id: 'toque_midas',
    name: 'Toque de Midas',
    category: 'conjuro',
    cost: 4,
    targetCount: 1,
    description: 'Convierte 1 carta seleccionada en material de Oro (+3 Doblones al ganar con ella).',
  },
  espejo_roto: {
    id: 'espejo_roto',
    name: 'Espejo Roto',
    category: 'conjuro',
    cost: 4,
    targetCount: 1,
    description: 'Convierte 1 carta seleccionada en Cristal (x2 Mult, 1/4 probabilidad de romperse).',
  },
  forja: {
    id: 'forja',
    name: 'Forja',
    category: 'conjuro',
    cost: 4,
    targetCount: 1,
    description: 'Convierte 1 carta seleccionada en Acero (x1.5 Mult mientras permanezca en mano).',
  },
  la_guillotina: {
    id: 'la_guillotina',
    name: 'La Guillotina',
    category: 'conjuro',
    cost: 3,
    targetCount: 2,
    description: 'Destruye permanentemente hasta 2 cartas seleccionadas de la mano.',
  },
  el_gemelo: {
    id: 'el_gemelo',
    name: 'El Gemelo',
    category: 'conjuro',
    cost: 4,
    targetCount: 1,
    description: 'Duplica 1 carta seleccionada con sus mejoras y la añade a tu baraja.',
  },
  ascenso: {
    id: 'ascenso',
    name: 'Ascenso',
    category: 'conjuro',
    cost: 3,
    targetCount: 2,
    description: 'Sube 1 rango hasta a 2 cartas (2→4→5→6→7→Sota→Caballo→Rey→Tres→As).',
  },
  sello_real: {
    id: 'sello_real',
    name: 'Sello Real',
    category: 'conjuro',
    cost: 4,
    targetCount: 1,
    description: 'Añade un Sello Rojo a 1 carta seleccionada (se reactiva 1 vez extra al puntuar).',
  },
  ritual_relampago: {
    id: 'ritual_relampago',
    name: 'Ritual Dorado',
    category: 'conjuro',
    cost: 4,
    targetCount: 1,
    description: 'Estampa Sello Dorado (+2 Doblones al jugar) y +20 Fichas permanentes a 1 carta.',
  },
  metamorfosis: {
    id: 'metamorfosis',
    name: 'Metamorfosis',
    category: 'conjuro',
    cost: 4,
    targetCount: 1,
    description: 'Convierte 1 carta seleccionada en Nacarada (+12 Mult) y sube 1 rango su fuerza.',
  },

  // 5 Reglas de Taberna
  regla_blanca: {
    id: 'regla_blanca',
    name: 'Tratado de la Blanca',
    category: 'regla',
    cost: 3,
    targetCount: 0,
    bazaTarget: 'blanca',
    description: 'Sube 1 nivel permanente la Baza Blanca (+15 Fichas, +1 Mult).',
  },
  regla_figuras: {
    id: 'regla_figuras',
    name: 'Tratado de Figuras',
    category: 'regla',
    cost: 3,
    targetCount: 0,
    bazaTarget: 'figuras',
    description: 'Sube 1 nivel permanente la Baza de Figuras (+15 Fichas, +1 Mult).',
  },
  regla_brisca: {
    id: 'regla_brisca',
    name: 'Tratado de la Brisca',
    category: 'regla',
    cost: 4,
    targetCount: 0,
    bazaTarget: 'brisca',
    description: 'Sube 1 nivel permanente la Baza Brisca (+15 Fichas, +1 Mult).',
  },
  regla_fallo: {
    id: 'regla_fallo',
    name: 'Tratado del Corte',
    category: 'regla',
    cost: 4,
    targetCount: 0,
    bazaTarget: 'fallo',
    description: 'Sube 1 nivel permanente el Fallo / Corte (+15 Fichas, +1 Mult).',
  },
  regla_arrastre: {
    id: 'regla_arrastre',
    name: 'Tratado del Arrastre',
    category: 'regla',
    cost: 4,
    targetCount: 0,
    bazaTarget: 'arrastre',
    description: 'Sube 1 nivel permanente la Baza de Arrastre (+20 Fichas, +2 Mult).',
  },

  // 3 Pactos de Medianoche
  pacto_sangre: {
    id: 'pacto_sangre',
    name: 'Pacto de Sangre',
    category: 'pacto',
    cost: 5,
    targetCount: 0,
    description: 'Convierte todos los Ases de tu baraja completa en material de Cristal.',
  },
  pacto_ambicion: {
    id: 'pacto_ambicion',
    name: 'Ambición',
    category: 'pacto',
    cost: 5,
    targetCount: 0,
    description: 'Crea 1 Parroquiano Raro aleatorio si hay hueco, pero pone tus Doblones a 0.',
  },
  pacto_clonacion: {
    id: 'pacto_clonacion',
    name: 'Clonación',
    category: 'pacto',
    cost: 5,
    targetCount: 0,
    description: 'Duplica 1 de tus Parroquianos al azar y destruye todos los demás.',
  },
  pacto_caos: {
    id: 'pacto_caos',
    name: 'Pacto del Caos',
    category: 'pacto',
    cost: 6,
    targetCount: 0,
    description: 'Transforma 6 cartas al azar con Materiales/Sellos aleatorios, +15 Doblones y +1 Conjuro.',
  },
  pacto_leyenda: {
    id: 'pacto_leyenda',
    name: 'Pacto Legendario',
    category: 'pacto',
    cost: 8,
    targetCount: 0,
    description: 'Invoca 1 Parroquiano Legendario aleatorio (si hay hueco), pero destruye 4 cartas de tu baraja.',
  },
};

export const CONJURO_IDS: ConsumableId[] = [
  'el_alquimista',
  'toque_midas',
  'espejo_roto',
  'forja',
  'la_guillotina',
  'el_gemelo',
  'ascenso',
  'sello_real',
  'ritual_relampago',
  'metamorfosis',
];

export const REGLA_IDS: ConsumableId[] = [
  'regla_blanca',
  'regla_figuras',
  'regla_brisca',
  'regla_fallo',
  'regla_arrastre',
];

export const PACTO_IDS: ConsumableId[] = [
  'pacto_sangre',
  'pacto_ambicion',
  'pacto_clonacion',
  'pacto_caos',
  'pacto_leyenda',
];

export const VOUCHER_CATALOG: Record<VoucherId, VoucherDefinition> = {
  hueco_parroquiano: {
    id: 'hueco_parroquiano',
    name: 'Mesa Ampliada',
    cost: 10,
    description: '+1 hueco permanente para Parroquianos en tu barra.',
  },
  mano_ancha: {
    id: 'mano_ancha',
    name: 'Guantelete de Seda',
    cost: 10,
    description: '+1 carta en mano al inicio y durante cada ronda (hasta 5).',
  },
  bolsillo_extra: {
    id: 'bolsillo_extra',
    name: 'Faltriquera Oculta',
    cost: 8,
    description: '+1 hueco permanente para Conjuros, Reglas y Pactos.',
  },
  reroll_barato: {
    id: 'reroll_barato',
    name: 'Llave de la Bodega',
    cost: 8,
    description: 'Las renovaciones (Reroll) en La Taberna cuestan 2 Doblones menos.',
  },
  licencia_leyenda: {
    id: 'licencia_leyenda',
    name: 'Licencia de Leyenda',
    cost: 12,
    description: 'Aumenta drásticamente la aparición de Parroquianos Raros/Legendarios y rebaja La Taberna.',
  },
};

export const STARTER_DECKS: Record<StarterDeckId, StarterDeckDefinition> = {
  clasica: {
    id: 'clasica',
    name: 'Baraja Española Clásica',
    description: '40 cartas tradicionales equilibradas y 4 Doblones iniciales.',
    unlockRequirementText: 'Desbloqueada desde el inicio.',
  },
  oros: {
    id: 'oros',
    name: 'Baraja de Oros',
    description: 'Empiezas con 12 Doblones y el doble de tope de interés (hasta 10 Doblones) en La Taberna.',
    unlockRequirementText: 'Alcanza la Apuesta 3 o consigue una baza de 1.000 puntos.',
  },
  sin_muestra: {
    id: 'sin_muestra',
    name: 'Baraja Sin Muestra',
    description: 'Sin palo de Triunfo en ninguna ronda, pero +1 hueco de Parroquiano y +1 carta en mano.',
    unlockRequirementText: 'Alcanza la Apuesta 5 o gana una partida.',
  },
  cristal: {
    id: 'cristal',
    name: 'Baraja de Cristal',
    description: '4 cartas aleatorias comienzan en Cristal (x2 Mult), pero los objetivos enemigos escalan x1.5.',
    unlockRequirementText: 'Supera la Apuesta 8 por primera vez.',
  },
  caos: {
    id: 'caos',
    name: 'Baraja del Caos',
    description: 'Empiezas con 1 Parroquiano al azar, 6 cartas mejoradas y 2 Conjuros iniciales.',
    unlockRequirementText: 'Alcanza la Apuesta 4 o consigue una baza de 2.000 puntos.',
  },
  arrastre_eterno: {
    id: 'arrastre_eterno',
    name: 'Baraja del Arrastre',
    description: 'Baraja compacta de 32 cartas (sin 2 ni 4), Baza de Arrastre Nivel 3 y +1 hueco de Consumible.',
    unlockRequirementText: 'Alcanza la Apuesta 6 o consigue una baza de 4.000 puntos.',
  },
};

export const BOSS_CATALOG: Record<BossId, BossDefinition> = {
  ciego_oros: {
    id: 'ciego_oros',
    name: 'El Ciego de Oros',
    description: 'Las cartas de Oros quedan debilitadas: 0 Fichas, sin efectos ni Triunfo.',
  },
  mano_corta: {
    id: 'mano_corta',
    name: 'Mano Corta',
    description: 'Juegas esta ronda con -1 carta en mano.',
  },
  el_farolero: {
    id: 'el_farolero',
    name: 'El Farolero',
    description: 'El rival juega sus cartas boca abajo hasta el momento de resolver la baza.',
  },
  sin_triunfo: {
    id: 'sin_triunfo',
    name: 'Sin Triunfo',
    description: 'Anula la Muestra durante toda la ronda: ningún palo es Triunfo.',
  },
  el_avaro: {
    id: 'el_avaro',
    name: 'El Avaro',
    description: 'Pierdes 2 Doblones cada vez que el rival gana una baza.',
  },
  arrastre_total: {
    id: 'arrastre_total',
    name: 'Arrastre Total',
    description: 'Las reglas estrictas de Arrastre obligatorio se aplican desde el turno 1.',
  },
  la_muralla: {
    id: 'la_muralla',
    name: 'La Muralla',
    description: 'El objetivo de puntos de esta Ciega Jefe se duplica (2x).',
  },
  el_inquisidor: {
    id: 'el_inquisidor',
    name: 'El Inquisidor',
    description: 'Debilita tu Parroquiano situado más a la izquierda en cada baza.',
  },
  el_espejo: {
    id: 'el_espejo',
    name: 'El Espejo Oscuro',
    description: 'Las cartas numéricas del 2 al 7 quedan debilitadas durante toda la ronda.',
  },
  el_recaudador: {
    id: 'el_recaudador',
    name: 'El Recaudador',
    description: 'Jugar una carta con Material o Sello cuesta 1 Doblón (si tienes saldo).',
  },
};

export const ALL_BOSS_IDS = Object.keys(BOSS_CATALOG) as BossId[];

export const SKIP_TAG_CATALOG: Record<SkipTagId, SkipTagDefinition> = {
  tienda_gratis: {
    id: 'tienda_gratis',
    name: 'Etiqueta de Invitación',
    description: 'Tu próxima visita a La Taberna tendrá los artículos sueltos y primer Reroll gratis.',
  },
  parroquiano_raro: {
    id: 'parroquiano_raro',
    name: 'Etiqueta del Maestre',
    description: 'Recibes 1 Parroquiano Raro gratis al instante (si tienes hueco libre).',
  },
  doblones_jefe: {
    id: 'doblones_jefe',
    name: 'Etiqueta del Tesorero',
    description: 'Obtienes +15 Doblones extra al derrotar a la Ciega Jefe de esta Apuesta.',
  },
  mejora_baza_gratis: {
    id: 'mejora_baza_gratis',
    name: 'Etiqueta de Maestría',
    description: 'Sube gratis 1 nivel a dos Tipos de Baza aleatorios.',
  },
};

export const ALL_SKIP_TAGS = Object.keys(SKIP_TAG_CATALOG) as SkipTagId[];

// Escalado exponencial: Ante 1 (120/200/320), Ante 2 (450/700/1100), Ante 3 (1600/2500/4000) ... Ante 8 (>100.000)
const ANTE_BASE_TARGETS: Array<[number, number, number]> = [
  [120, 200, 320],
  [450, 700, 1100],
  [1600, 2500, 4000],
  [5500, 8500, 13000],
  [18000, 26000, 38000],
  [48000, 64000, 82000],
  [90000, 105000, 120000],
  [130000, 150000, 180000],
];

export function getBlindTargetScore(
  ante: number,
  blindIndex: 0 | 1 | 2,
  deckId: StarterDeckId,
  bossId: BossId | null,
): number {
  let base: number;
  if (ante <= ANTE_BASE_TARGETS.length) {
    base = ANTE_BASE_TARGETS[ante - 1][blindIndex];
  } else {
    const extraAntes = ante - ANTE_BASE_TARGETS.length;
    const eighth = ANTE_BASE_TARGETS[ANTE_BASE_TARGETS.length - 1][blindIndex];
    base = Math.round(eighth * Math.pow(1.85, extraAntes));
  }

  let mult = 1;
  if (deckId === 'cristal') mult *= 1.5;
  if (blindIndex === 2 && bossId === 'la_muralla') mult *= 2;
  return Math.round(base * mult);
}
