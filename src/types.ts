export type Suit = 'oros' | 'copas' | 'espadas' | 'bastos';

export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12;

export type CardMaterial = 'none' | 'oro' | 'cristal' | 'acero' | 'nacarada';

export type CardSeal = 'none' | 'rojo' | 'dorado';

export interface PlayingCardData {
  id: string;
  suit: Suit;
  rank: Rank;
  material: CardMaterial;
  seal: CardSeal;
  bonusChips: number;
}

export type BazaTypeId = 'blanca' | 'figuras' | 'brisca' | 'fallo' | 'arrastre';

export interface BazaLevelState {
  level: number;
}

export type JokerRarity = 'Común' | 'Poco Común' | 'Raro' | 'Legendario';

export type JokerId =
  | 'el_abuelo'
  | 'siete_muestra'
  | 'las_cuarenta'
  | 'fiebre_oro'
  | 'matagigantes'
  | 'el_tahur'
  | 'borracho_taberna'
  | 'carta_blanca'
  | 'el_espadachin'
  | 'copas_llenas'
  | 'bastos_pesados'
  | 'la_cartomante'
  | 'el_prestamista'
  | 'puro_arrastre'
  | 'rey_mesa'
  | 'as_manga'
  | 'doble_triunfo'
  | 'croupier_corrupto'
  | 'coleccionista'
  | 'leyenda_meson'
  | 'el_mesonero'
  | 'el_imitador'
  | 'rey_loco'
  | 'todo_al_rojo'
  | 'furia_tablero'
  | 'el_cantaor'
  | 'caos_mazo'
  | 'mano_fantasma';

export interface JokerDefinition {
  id: JokerId;
  name: string;
  rarity: JokerRarity;
  cost: number;
  description: string;
  shortHint: string;
}

export interface JokerInstance {
  uid: string;
  id: JokerId;
  bonusMult: number;
  xMultBonus: number; // additive to 1.0 (e.g., 0.25 => x1.25)
  sellValue: number;
}

export type ConsumableCategory = 'conjuro' | 'regla' | 'pacto';

export type ConsumableId =
  // 10 Conjuros
  | 'el_alquimista'
  | 'toque_midas'
  | 'espejo_roto'
  | 'forja'
  | 'la_guillotina'
  | 'el_gemelo'
  | 'ascenso'
  | 'sello_real'
  | 'ritual_relampago'
  | 'metamorfosis'
  // 5 Reglas de Taberna
  | 'regla_blanca'
  | 'regla_figuras'
  | 'regla_brisca'
  | 'regla_fallo'
  | 'regla_arrastre'
  // 5 Pactos de Medianoche
  | 'pacto_sangre'
  | 'pacto_ambicion'
  | 'pacto_clonacion'
  | 'pacto_caos'
  | 'pacto_leyenda';

export interface ConsumableDefinition {
  id: ConsumableId;
  name: string;
  category: ConsumableCategory;
  cost: number;
  targetCount: 0 | 1 | 2;
  description: string;
  bazaTarget?: BazaTypeId;
}

export interface ConsumableInstance {
  uid: string;
  id: ConsumableId;
  sellValue: number;
}

export type VoucherId =
  | 'hueco_parroquiano'
  | 'mano_ancha'
  | 'bolsillo_extra'
  | 'reroll_barato'
  | 'licencia_leyenda';

export interface VoucherDefinition {
  id: VoucherId;
  name: string;
  cost: number;
  description: string;
}

export type StarterDeckId =
  | 'clasica'
  | 'oros'
  | 'sin_muestra'
  | 'cristal'
  | 'caos'
  | 'arrastre_eterno';

export interface StarterDeckDefinition {
  id: StarterDeckId;
  name: string;
  description: string;
  unlockRequirementText: string;
}

export type BossId =
  | 'ciego_oros'
  | 'mano_corta'
  | 'el_farolero'
  | 'sin_triunfo'
  | 'el_avaro'
  | 'arrastre_total'
  | 'la_muralla'
  | 'el_inquisidor'
  | 'el_espejo'
  | 'el_recaudador';

export interface BossDefinition {
  id: BossId;
  name: string;
  description: string;
}

export type BlindType = 'small' | 'big' | 'boss';

export type SkipTagId =
  | 'tienda_gratis'
  | 'parroquiano_raro'
  | 'doblones_jefe'
  | 'mejora_baza_gratis';

export interface SkipTagDefinition {
  id: SkipTagId;
  name: string;
  description: string;
}

export type BoosterPackType = 'parroquianos' | 'conjuros' | 'reglas' | 'baraja';

export interface ShopItem {
  uid: string;
  kind: 'joker' | 'consumable';
  itemId: JokerId | ConsumableId;
  cost: number;
  sold: boolean;
}

export interface ShopPack {
  uid: string;
  type: BoosterPackType;
  name: string;
  description: string;
  cost: number;
  opened: boolean;
}

export interface ShopState {
  items: ShopItem[];
  packs: ShopPack[];
  voucherId: VoucherId | null;
  voucherBought: boolean;
  rerollCost: number;
  freeFirstVisit: boolean;
}

export interface ScoreStep {
  id: string;
  sourceType: 'base' | 'card' | 'joker' | 'hand_card' | 'arrastre' | 'canto' | 'total';
  sourceId?: string; // card.id or joker.uid
  label: string;
  deltaChips?: number;
  deltaMult?: number;
  multX?: number;
  deltaDoblones?: number;
  chipsAfter: number;
  multAfter: number;
  highlightColor: 'blue' | 'red' | 'amber' | 'emerald' | 'purple';
  brokenCardId?: string;
}

export interface BazaResolution {
  playerWon: boolean;
  bazaType: BazaTypeId;
  bazaLabel: string;
  synergyLabel?: string;
  steps: ScoreStep[];
  finalPoints: number;
  doblonesEarned: number;
  brokenCardIds: string[];
  destroyedPlayedCard: boolean;
  updatedDeck: PlayingCardData[];
  updatedJokers: JokerInstance[];
  createdConsumable?: ConsumableInstance;
}

export type GameScreen =
  | 'deck_select'
  | 'blind_select'
  | 'playing'
  | 'shop'
  | 'game_over'
  | 'victory';

export interface RoundState {
  blindType: BlindType;
  bossId: BossId | null;
  targetScore: number;
  currentScore: number;
  drawPile: PlayingCardData[];
  rivalDrawPile: PlayingCardData[];
  muestra: PlayingCardData | null;
  muestraTaken: boolean;
  trumpSuit: Suit | null;
  playerHand: PlayingCardData[];
  rivalHand: PlayingCardData[];
  tablePlayerCard: PlayingCardData | null;
  tableRivalCard: PlayingCardData | null;
  turnOwner: 'player' | 'rival';
  firstLead: 'player' | 'rival';
  currentLeader: 'player' | 'rival';
  cantosUsedSuits: Suit[];
  bazasPlayed: number;
  bazasWon: number;
  winStreak?: number;
  doblonesEarnedInRound: number;
  blindClearedNotified: boolean;
  croupierTriggeredThisRound: boolean;
  lastBazaMessage: string | null;
}

export interface RunState {
  runId: string;
  deckId: StarterDeckId;
  ante: number; // 1..8+
  endlessMode: boolean;
  currentBlindIndex: 0 | 1 | 2; // 0: small, 1: big, 2: boss
  bossByAnte: BossId[];
  smallSkipTag: SkipTagId;
  doblones: number;
  playerDeck: PlayingCardData[];
  jokers: JokerInstance[];
  maxJokers: number;
  consumables: ConsumableInstance[];
  maxConsumables: number;
  handSize: number;
  rerollDiscount: number;
  vouchersOwned: VoucherId[];
  bazaLevels: Record<BazaTypeId, number>;
  activeTags: SkipTagId[];
  round: RoundState | null;
  shop: ShopState | null;
  totalBazasWon: number;
  bestSingleBaza: number;
  totalPointsEarned: number;
}

export interface PersistentRecords {
  highScoreRun: number;
  bestBaza: number;
  runsWon: number;
  runsPlayed: number;
  unlockedDecks: StarterDeckId[];
}

export interface SaveFileV1 {
  version: 1;
  savedAt: number;
  screen: GameScreen;
  run: RunState | null;
  records: PersistentRecords;
}
