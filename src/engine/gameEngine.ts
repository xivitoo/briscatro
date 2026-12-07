import {
  ALL_BOSS_IDS,
  ALL_JOKER_IDS,
  ALL_SKIP_TAGS,
  ASCENSO_ORDER,
  BAZA_TYPES,
  CONJURO_IDS,
  CONSUMABLE_CATALOG,
  JOKER_CATALOG,
  PACTO_IDS,
  RANK_BASE_CHIPS,
  RANK_NAMES,
  RANK_STRENGTH,
  RANKS,
  REGLA_IDS,
  STARTER_DECKS,
  SUIT_NAMES,
  SUITS,
  VOUCHER_CATALOG,
  getBlindTargetScore,
} from '../data/catalog';
import type {
  BazaResolution,
  BazaTypeId,
  BlindType,
  BoosterPackType,
  BossId,
  CardMaterial,
  CardSeal,
  ConsumableId,
  ConsumableInstance,
  JokerId,
  JokerInstance,
  PersistentRecords,
  PlayingCardData,
  RoundState,
  RunState,
  SaveFileV1,
  ScoreStep,
  ShopItem,
  ShopPack,
  ShopState,
  SkipTagId,
  StarterDeckId,
  Suit,
  VoucherId,
} from '../types';

export const SAVE_STORAGE_KEY = 'briscatro_xiviot_save_v1';

export const DEFAULT_RECORDS: PersistentRecords = {
  highScoreRun: 0,
  bestBaza: 0,
  runsWon: 0,
  runsPlayed: 0,
  unlockedDecks: ['clasica'],
};

let uidCounter = 0;
export function makeUid(prefix = 'id'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function createStandardSpanishDeck(): PlayingCardData[] {
  const cards: PlayingCardData[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({
        id: makeUid(`card_${suit}_${rank}`),
        suit,
        rank,
        material: 'none',
        seal: 'none',
        bonusChips: 0,
      });
    }
  }
  return cards;
}

export function createNewRun(deckId: StarterDeckId): RunState {
  let deck = createStandardSpanishDeck();
  let doblones = 4;
  let maxJokers = 5;
  let maxConsumables = 2;
  let handSize = 3;
  const jokers: JokerInstance[] = [];
  const consumables: ConsumableInstance[] = [];
  const bazaLevels: Record<BazaTypeId, number> = {
    blanca: 1,
    figuras: 1,
    brisca: 1,
    fallo: 1,
    arrastre: 1,
  };

  if (deckId === 'oros') {
    doblones = 12;
  } else if (deckId === 'sin_muestra') {
    maxJokers = 6;
    handSize = 4;
  } else if (deckId === 'cristal') {
    const indices = shuffleArray(deck.map((_, idx) => idx)).slice(0, 4);
    for (const idx of indices) {
      deck[idx] = { ...deck[idx], material: 'cristal' };
    }
  } else if (deckId === 'caos') {
    doblones = 6;
    const mats: CardMaterial[] = ['oro', 'cristal', 'acero', 'nacarada'];
    const indices = shuffleArray(deck.map((_, idx) => idx)).slice(0, 6);
    for (const idx of indices) {
      deck[idx] = {
        ...deck[idx],
        suit: pickRandom(SUITS),
        material: pickRandom(mats),
        seal: Math.random() < 0.35 ? pickRandom(['rojo', 'dorado']) : 'none',
      };
    }
    const starterJokerId = pickRandom(ALL_JOKER_IDS);
    jokers.push({
      uid: makeUid('joker'),
      id: starterJokerId,
      bonusMult: 0,
      xMultBonus: 0,
      sellValue: Math.max(1, Math.floor(JOKER_CATALOG[starterJokerId].cost / 2)),
    });
    for (let i = 0; i < 2; i++) {
      const cid = pickRandom(CONJURO_IDS);
      consumables.push({
        uid: makeUid('cons'),
        id: cid,
        sellValue: Math.max(1, Math.floor(CONSUMABLE_CATALOG[cid].cost / 2)),
      });
    }
  } else if (deckId === 'arrastre_eterno') {
    deck = deck.filter((c) => c.rank !== 2 && c.rank !== 4);
    bazaLevels.arrastre = 3;
    maxConsumables = 3;
    doblones = 6;
  }

  const bossByAnte = shuffleArray(ALL_BOSS_IDS);
  const smallSkipTag = pickRandom(ALL_SKIP_TAGS);

  return {
    runId: makeUid('run'),
    deckId,
    ante: 1,
    endlessMode: false,
    currentBlindIndex: 0,
    bossByAnte,
    smallSkipTag,
    doblones,
    playerDeck: deck,
    jokers,
    maxJokers,
    consumables,
    maxConsumables,
    handSize,
    rerollDiscount: 0,
    vouchersOwned: [],
    bazaLevels,
    activeTags: [],
    round: null,
    shop: null,
    totalBazasWon: 0,
    bestSingleBaza: 0,
    totalPointsEarned: 0,
  };
}

export function getEffectiveHandSize(run: RunState, bossId: BossId | null): number {
  let size = run.handSize;
  if (bossId === 'mano_corta') size -= 1;
  return Math.max(2, Math.min(5, size));
}

export function isJokerDebilitated(jokerIndex: number, bossId: BossId | null): boolean {
  return bossId === 'el_inquisidor' && jokerIndex === 0;
}

export function getEffectiveJokerIdAt(
  jokers: JokerInstance[],
  index: number,
): JokerId | null {
  const j = jokers[index];
  if (!j) return null;
  if (j.id !== 'el_imitador') return j.id;
  const right = jokers[index + 1];
  if (!right || right.id === 'el_imitador') return null;
  return right.id;
}

export function countActiveJoker(
  jokers: JokerInstance[],
  id: JokerId,
  bossId: BossId | null,
): number {
  let count = 0;
  for (let idx = 0; idx < jokers.length; idx++) {
    if (isJokerDebilitated(idx, bossId)) continue;
    const eff = getEffectiveJokerIdAt(jokers, idx);
    if (eff === id) count += 1;
  }
  return count;
}

export function hasActiveJoker(
  jokers: JokerInstance[],
  id: JokerId,
  bossId: BossId | null,
): boolean {
  return countActiveJoker(jokers, id, bossId) > 0;
}

export function isCardDebilitated(card: PlayingCardData, bossId: BossId | null): boolean {
  if (bossId === 'ciego_oros' && card.suit === 'oros') return true;
  if (bossId === 'el_espejo' && card.rank >= 2 && card.rank <= 7) return true;
  return false;
}

export function isCardTrump(
  card: PlayingCardData,
  trumpSuit: Suit | null,
  jokers: JokerInstance[],
  bossId: BossId | null,
): boolean {
  if (isCardDebilitated(card, bossId)) return false;
  if (trumpSuit !== null && card.suit === trumpSuit) return true;
  if (hasActiveJoker(jokers, 'doble_triunfo', bossId) && card.suit === 'oros') return true;
  return false;
}

export function getCardsRemainingInMazo(round: RoundState): number {
  return round.drawPile.length + (round.muestra && !round.muestraTaken ? 1 : 0);
}

export function isArrastreActive(round: RoundState): boolean {
  if (round.bossId === 'arrastre_total') return true;
  return getCardsRemainingInMazo(round) === 0;
}

export function startRound(run: RunState, blindIndex: 0 | 1 | 2): RunState {
  const blindType: BlindType = blindIndex === 0 ? 'small' : blindIndex === 1 ? 'big' : 'boss';
  const bossId: BossId | null =
    blindType === 'boss'
      ? run.bossByAnte[(run.ante - 1) % run.bossByAnte.length]
      : null;

  const targetScore = getBlindTargetScore(run.ante, blindIndex, run.deckId, bossId);
  const handSize = getEffectiveHandSize(run, bossId);

  const shuffledPlayer = shuffleArray(run.playerDeck.map((c) => ({ ...c })));
  const playerHand = shuffledPlayer.splice(0, Math.min(handSize, shuffledPlayer.length));

  // Rival draws from same round deck (plays fair rank/suit) so total bazas matches Brisca pacing
  const rivalHand = shuffledPlayer.splice(0, Math.min(handSize, shuffledPlayer.length));

  let muestra: PlayingCardData | null = null;
  let muestraTaken = true;
  if (shuffledPlayer.length > 0) {
    muestra = shuffledPlayer.pop() || null;
    muestraTaken = muestra === null;
  }

  let trumpSuit: Suit | null = muestra ? muestra.suit : null;
  if (run.deckId === 'sin_muestra' || bossId === 'sin_triunfo') {
    trumpSuit = null;
  }

  // Deterministic starting initiative alternating by round/ante
  const firstLead: 'player' | 'rival' = (run.ante + blindIndex) % 2 === 0 ? 'player' : 'rival';

  const round: RoundState = {
    blindType,
    bossId,
    targetScore,
    currentScore: 0,
    drawPile: shuffledPlayer,
    rivalDrawPile: [],
    muestra,
    muestraTaken,
    trumpSuit,
    playerHand,
    rivalHand,
    tablePlayerCard: null,
    tableRivalCard: null,
    turnOwner: firstLead,
    firstLead,
    currentLeader: firstLead,
    cantosUsedSuits: [],
    bazasPlayed: 0,
    bazasWon: 0,
    winStreak: 0,
    doblonesEarnedInRound: 0,
    blindClearedNotified: false,
    croupierTriggeredThisRound: false,
    lastBazaMessage: null,
  };

  return {
    ...run,
    currentBlindIndex: blindIndex,
    round,
    shop: null,
  };
}

/**
 * Determines whether cardA beats cardB given leadSuit and trump rules.
 * cardA is assumed to be compared against cardB.
 */
export function doesCardBeat(
  candidate: PlayingCardData,
  opponent: PlayingCardData,
  leadSuit: Suit,
  trumpSuit: Suit | null,
  jokers: JokerInstance[],
  bossId: BossId | null,
  candidateLed: boolean,
): boolean {
  const candTrump = isCardTrump(candidate, trumpSuit, jokers, bossId);
  const oppTrump = isCardTrump(opponent, trumpSuit, jokers, bossId);

  if (candTrump && !oppTrump) return true;
  if (!candTrump && oppTrump) return false;

  if (candTrump && oppTrump) {
    const sA = RANK_STRENGTH[candidate.rank];
    const sB = RANK_STRENGTH[opponent.rank];
    if (sA !== sB) return sA > sB;
    // Tie-breaker when Doble Triunfo causes two different trump suits of equal rank:
    // Muestra trump beats secondary Oros trump, else whoever led wins
    if (trumpSuit && candidate.suit === trumpSuit && opponent.suit !== trumpSuit) return true;
    if (trumpSuit && opponent.suit === trumpSuit && candidate.suit !== trumpSuit) return false;
    return candidateLed;
  }

  // Neither is trump: only leadSuit can win
  const candLead = candidate.suit === leadSuit;
  const oppLead = opponent.suit === leadSuit;
  if (candLead && !oppLead) return true;
  if (!candLead && oppLead) return false;
  if (candLead && oppLead) {
    const sA = RANK_STRENGTH[candidate.rank];
    const sB = RANK_STRENGTH[opponent.rank];
    if (sA !== sB) return sA > sB;
    return candidateLed;
  }

  return candidateLed;
}

export function getLegalCards(
  hand: PlayingCardData[],
  leadCard: PlayingCardData | null,
  round: RoundState,
  jokers: JokerInstance[],
): { legalIds: Set<string>; reasons: Record<string, string> } {
  const allLegal = new Set(hand.map((c) => c.id));
  const reasons: Record<string, string> = {};

  // Only restricted when responding second during Arrastre
  if (!leadCard || !isArrastreActive(round)) {
    return { legalIds: allLegal, reasons };
  }

  const leadSuit = leadCard.suit;
  const sameSuitCards = hand.filter((c) => c.suit === leadSuit);

  if (sameSuitCards.length > 0) {
    const beatingSameSuit = sameSuitCards.filter((c) =>
      doesCardBeat(c, leadCard, leadSuit, round.trumpSuit, jokers, round.bossId, false),
    );
    const allowed = beatingSameSuit.length > 0 ? beatingSameSuit : sameSuitCards;
    const allowedIds = new Set(allowed.map((c) => c.id));
    for (const c of hand) {
      if (!allowedIds.has(c.id)) {
        reasons[c.id] =
          beatingSameSuit.length > 0
            ? `Arrastre obligatorio: debes asistir a ${SUIT_NAMES[leadSuit]} y superar la carta rival.`
            : `Arrastre obligatorio: debes asistir al palo de salida (${SUIT_NAMES[leadSuit]}).`;
      }
    }
    return { legalIds: allowedIds, reasons };
  }

  // No cards of leadSuit: must trump if holding any trump
  const trumpCards = hand.filter((c) =>
    isCardTrump(c, round.trumpSuit, jokers, round.bossId),
  );
  if (trumpCards.length > 0) {
    const allowedIds = new Set(trumpCards.map((c) => c.id));
    for (const c of hand) {
      if (!allowedIds.has(c.id)) {
        reasons[c.id] = `Arrastre obligatorio: sin ${SUIT_NAMES[leadSuit]}, debes fallar con Triunfo.`;
      }
    }
    return { legalIds: allowedIds, reasons };
  }

  return { legalIds: allLegal, reasons };
}

export function chooseRivalCard(round: RoundState, jokers: JokerInstance[]): PlayingCardData | null {
  const hand = round.rivalHand;
  if (hand.length === 0) return null;

  const leadCard = round.tablePlayerCard;
  const { legalIds } = getLegalCards(hand, leadCard, round, jokers);
  const legal = hand.filter((c) => legalIds.has(c.id));
  const pool = legal.length > 0 ? legal : hand;

  // Rival responding second
  if (leadCard) {
    const winning = pool.filter((c) =>
      doesCardBeat(c, leadCard, leadCard.suit, round.trumpSuit, jokers, round.bossId, false),
    );
    if (winning.length > 0) {
      // Win with cheapest winning card if player card has decent value or in arrastre
      const leadValue = RANK_BASE_CHIPS[leadCard.rank];
      if (leadValue >= 7 || isArrastreActive(round) || Math.random() < 0.72) {
        return [...winning].sort((a, b) => {
          const tA = isCardTrump(a, round.trumpSuit, jokers, round.bossId) ? 1 : 0;
          const tB = isCardTrump(b, round.trumpSuit, jokers, round.bossId) ? 1 : 0;
          if (tA !== tB) return tA - tB;
          return RANK_STRENGTH[a.rank] - RANK_STRENGTH[b.rank];
        })[0];
      }
    }
    // Discard lowest value legal card
    return [...pool].sort((a, b) => {
      const tA = isCardTrump(a, round.trumpSuit, jokers, round.bossId) ? 1 : 0;
      const tB = isCardTrump(b, round.trumpSuit, jokers, round.bossId) ? 1 : 0;
      if (tA !== tB) return tA - tB;
      return RANK_BASE_CHIPS[a.rank] - RANK_BASE_CHIPS[b.rank];
    })[0];
  }

  // Rival leading first: prefer weak non-trumps first so game stays tactical
  const sorted = [...pool].sort((a, b) => {
    const tA = isCardTrump(a, round.trumpSuit, jokers, round.bossId) ? 1 : 0;
    const tB = isCardTrump(b, round.trumpSuit, jokers, round.bossId) ? 1 : 0;
    if (tA !== tB) return tA - tB;
    return RANK_BASE_CHIPS[a.rank] - RANK_BASE_CHIPS[b.rank];
  });
  // Slight variety between cheapest two cards
  const idx = sorted.length > 1 && Math.random() < 0.28 ? 1 : 0;
  return sorted[idx];
}

export function canSwapSevenWithMuestra(round: RoundState, jokers: JokerInstance[]): boolean {
  if (!round.muestra || round.muestraTaken || round.drawPile.length === 0) return false;
  if (round.trumpSuit === null) return false;
  if (round.turnOwner !== 'player' || round.tablePlayerCard !== null) return false;
  const seven = round.playerHand.find(
    (c) =>
      c.suit === round.trumpSuit &&
      c.rank === 7 &&
      !isCardDebilitated(c, round.bossId),
  );
  if (!seven) return false;
  // Also ensure muestra isn't debilitated if Oros
  void jokers;
  return true;
}

export function getAvailableCantos(
  round: RoundState,
  jokers: JokerInstance[],
): Array<{ suit: Suit; isCuarenta: boolean; points: number; doblones: number }> {
  if (round.turnOwner !== 'player' || round.tablePlayerCard !== null) return [];
  const results: Array<{ suit: Suit; isCuarenta: boolean; points: number; doblones: number }> = [];

  for (const suit of SUITS) {
    if (round.cantosUsedSuits.includes(suit)) continue;
    if (round.bossId === 'ciego_oros' && suit === 'oros') continue;
    const hasRey = round.playerHand.some((c) => c.suit === suit && c.rank === 12);
    const hasCaballo = round.playerHand.some((c) => c.suit === suit && c.rank === 11);
    if (hasRey && hasCaballo) {
      const isTrump =
        (round.trumpSuit !== null && suit === round.trumpSuit) ||
        (hasActiveJoker(jokers, 'doble_triunfo', round.bossId) && suit === 'oros');
      const base = isTrump ? 80 : 40;
      results.push({
        suit,
        isCuarenta: isTrump,
        points: base,
        doblones: isTrump ? 3 : 1,
      });
    }
  }

  return results.sort((a, b) => Number(b.isCuarenta) - Number(a.isCuarenta));
}

export function getCantoScaledPoints(
  basePoints: number,
  run: RunState,
): number {
  const anteScale = 1 + (run.ante - 1) * 0.75;
  const briscaLvlBonus = (run.bazaLevels.brisca - 1) * 0.35;
  const cantaorCount = countActiveJoker(run.jokers, 'el_cantaor', run.round?.bossId ?? null);
  const cantaorMult = cantaorCount > 0 ? Math.pow(2, cantaorCount) : 1;
  return Math.round(basePoints * (anteScale + briscaLvlBonus) * cantaorMult);
}

export function determineBazaType(
  playerCard: PlayingCardData,
  rivalCard: PlayingCardData | null,
  round: RoundState,
  jokers: JokerInstance[],
): { bazaType: BazaTypeId; synergyLabel?: string; synergyChips: number; synergyMult: number } {
  const arrastre = isArrastreActive(round);
  const rivalLed = round.currentLeader === 'rival' && rivalCard !== null;
  const playerIsTrump = isCardTrump(playerCard, round.trumpSuit, jokers, round.bossId);
  const rivalIsTrump = rivalCard
    ? isCardTrump(rivalCard, round.trumpSuit, jokers, round.bossId)
    : false;
  const isFallo = rivalLed && !rivalIsTrump && playerIsTrump;
  const isBrisca = playerCard.rank === 1 || playerCard.rank === 3;

  if (arrastre) {
    if (isFallo && isBrisca) {
      return {
        bazaType: 'arrastre',
        synergyLabel: 'Sinergia Arrastre + Corte Brisca',
        synergyChips: 30,
        synergyMult: 2,
      };
    }
    if (isFallo) {
      return {
        bazaType: 'arrastre',
        synergyLabel: 'Sinergia Arrastre + Fallo',
        synergyChips: 20,
        synergyMult: 1,
      };
    }
    if (isBrisca) {
      return {
        bazaType: 'arrastre',
        synergyLabel: 'Sinergia Arrastre + Brisca',
        synergyChips: 25,
        synergyMult: 1,
      };
    }
    return { bazaType: 'arrastre', synergyChips: 0, synergyMult: 0 };
  }

  if (isFallo) {
    if (isBrisca) {
      return {
        bazaType: 'fallo',
        synergyLabel: 'Sinergia Corte + Brisca',
        synergyChips: 20,
        synergyMult: 1,
      };
    }
    return { bazaType: 'fallo', synergyChips: 0, synergyMult: 0 };
  }

  if (isBrisca) {
    return { bazaType: 'brisca', synergyChips: 0, synergyMult: 0 };
  }

  if (playerCard.rank >= 10) {
    return { bazaType: 'figuras', synergyChips: 0, synergyMult: 0 };
  }

  return { bazaType: 'blanca', synergyChips: 0, synergyMult: 0 };
}

export function evaluateBazaScore(
  run: RunState,
  round: RoundState,
  playerCard: PlayingCardData,
  rivalCard: PlayingCardData | null,
  playerWon: boolean,
): BazaResolution {
  let updatedDeck = run.playerDeck.map((c) => ({ ...c }));
  let updatedJokers = run.jokers.map((j) => ({ ...j }));
  const steps: ScoreStep[] = [];
  let doblonesEarned = 0;
  const brokenCardIds: string[] = [];
  let destroyedPlayedCard = false;

  // Sello Dorado triggers on play regardless of win/loss (unless debilitated)
  if (playerCard.seal === 'dorado' && !isCardDebilitated(playerCard, round.bossId)) {
    doblonesEarned += 2;
  }

  // Boss: El Recaudador (-1 Doblón when playing any Material or Seal)
  if (
    round.bossId === 'el_recaudador' &&
    (playerCard.material !== 'none' || playerCard.seal !== 'none') &&
    run.doblones + doblonesEarned > 0
  ) {
    doblonesEarned -= 1;
  }

  if (!playerWon) {
    if (round.bossId === 'el_avaro') {
      doblonesEarned -= 2;
    }
    // Reset El Mesonero streak on loss
    updatedJokers = updatedJokers.map((j) =>
      j.id === 'el_mesonero' ? { ...j, bonusMult: 0 } : j,
    );
    return {
      playerWon: false,
      bazaType: 'blanca',
      bazaLabel: 'Baza perdida',
      steps: [],
      finalPoints: 0,
      doblonesEarned,
      brokenCardIds,
      destroyedPlayedCard,
      updatedDeck,
      updatedJokers,
    };
  }

  const arrastre = isArrastreActive(round);
  const { bazaType, synergyLabel, synergyChips, synergyMult } = determineBazaType(
    playerCard,
    rivalCard,
    round,
    updatedJokers,
  );
  const bazaInfo = BAZA_TYPES[bazaType];
  const level = run.bazaLevels[bazaType] || 1;
  let chips =
    bazaInfo.baseChips + (level - 1) * bazaInfo.chipsPerLevel + synergyChips;
  let mult =
    bazaInfo.baseMult + (level - 1) * bazaInfo.multPerLevel + synergyMult;
  let xMultProduct = 1;

  steps.push({
    id: makeUid('step'),
    sourceType: 'base',
    label: `${bazaInfo.name} (Niv. ${level})${synergyLabel ? ` · ${synergyLabel}` : ''}`,
    deltaChips: chips,
    deltaMult: mult,
    chipsAfter: chips,
    multAfter: mult,
    highlightColor: 'blue',
  });

  // Remaining hand cards (for Rey de la Mesa, Las Cuarenta, Acero, As en la Manga, Mano Fantasma)
  const remainingHand = round.playerHand.filter((c) => c.id !== playerCard.id);
  const mazoRemaining = getCardsRemainingInMazo(round);

  // Check active jokers (respecting El Imitador)
  const leyendaCopies = countActiveJoker(updatedJokers, 'leyenda_meson', round.bossId);
  const leyendaCount = leyendaCopies * updatedJokers.length;
  const matagigantesCopies =
    playerCard.rank === 2 &&
    rivalCard !== null &&
    (rivalCard.rank === 1 || rivalCard.rank === 3)
      ? countActiveJoker(updatedJokers, 'matagigantes', round.bossId)
      : 0;

  const playerRetriggers =
    1 +
    (playerCard.seal === 'rojo' && !isCardDebilitated(playerCard, round.bossId) ? 1 : 0) +
    matagigantesCopies * 3 +
    leyendaCount;

  const rivalRetriggers =
    (rivalCard ? 1 : 0) +
    (rivalCard ? matagigantesCopies * 3 : 0) +
    (rivalCard ? leyendaCount : 0);

  const espadachinCopies = countActiveJoker(updatedJokers, 'el_espadachin', round.bossId);
  const copasLlenasCopies = countActiveJoker(updatedJokers, 'copas_llenas', round.bossId);
  const bastosPesadosCopies = countActiveJoker(updatedJokers, 'bastos_pesados', round.bossId);
  const todoAlRojoCopies = countActiveJoker(updatedJokers, 'todo_al_rojo', round.bossId);

  const scoreSingleCard = (
    card: PlayingCardData,
    isPlayersOwnCard: boolean,
    repetitions: number,
  ) => {
    const debilitated = isCardDebilitated(card, round.bossId);
    for (let rep = 0; rep < repetitions; rep++) {
      if (debilitated) {
        steps.push({
          id: makeUid('step'),
          sourceType: 'card',
          sourceId: card.id,
          label: `${RANK_NAMES[card.rank]} de ${SUIT_NAMES[card.suit]} (Debilitada)`,
          deltaChips: 0,
          chipsAfter: chips,
          multAfter: mult,
          highlightColor: 'red',
        });
        continue;
      }

      // Copas Llenas: permanent +8 Fichas per copy on scored Copas card
      if (copasLlenasCopies > 0 && card.suit === 'copas' && isPlayersOwnCard) {
        const addPerm = 8 * copasLlenasCopies;
        const deckIdx = updatedDeck.findIndex((d) => d.id === card.id);
        if (deckIdx !== -1) {
          updatedDeck[deckIdx] = {
            ...updatedDeck[deckIdx],
            bonusChips: updatedDeck[deckIdx].bonusChips + addPerm,
          };
        }
        card.bonusChips += addPerm;
      }

      const cardChips = RANK_BASE_CHIPS[card.rank] + (isPlayersOwnCard ? card.bonusChips : 0);
      chips += cardChips;

      let stepDeltaMult = 0;
      let stepMultX = 1;
      let stepDoblones = 0;
      let stepDeltaChips = cardChips;

      if (isPlayersOwnCard) {
        if (card.material === 'oro') {
          doblonesEarned += 3;
          stepDoblones += 3;
        } else if (card.material === 'nacarada') {
          mult += 12;
          stepDeltaMult += 12;
        } else if (card.material === 'cristal') {
          xMultProduct *= 2;
          stepMultX *= 2;
        }
      }

      if (espadachinCopies > 0 && card.suit === 'espadas') {
        const addM = 8 * espadachinCopies;
        mult += addM;
        stepDeltaMult += addM;
      }
      if (bastosPesadosCopies > 0 && card.suit === 'bastos') {
        const addC = 45 * bastosPesadosCopies;
        chips += addC;
        stepDeltaChips += addC;
        const oldMult = mult;
        mult = Math.max(1, mult - bastosPesadosCopies);
        stepDeltaMult += mult - oldMult;
      }
      if (todoAlRojoCopies > 0) {
        if (card.suit === 'oros' || card.suit === 'copas') {
          const addM = 10 * todoAlRojoCopies;
          mult += addM;
          stepDeltaMult += addM;
        } else {
          const lossC = 15 * todoAlRojoCopies;
          const oldChips = chips;
          chips = Math.max(1, chips - lossC);
          stepDeltaChips += chips - oldChips;
        }
      }

      const repTag = rep > 0 ? ` (Reactivación ${rep})` : '';
      steps.push({
        id: makeUid('step'),
        sourceType: 'card',
        sourceId: card.id,
        label: `${RANK_NAMES[card.rank]} de ${SUIT_NAMES[card.suit]}${repTag}`,
        deltaChips: stepDeltaChips,
        deltaMult: stepDeltaMult !== 0 ? stepDeltaMult : undefined,
        multX: stepMultX > 1 ? stepMultX : undefined,
        deltaDoblones: stepDoblones > 0 ? stepDoblones : undefined,
        chipsAfter: chips,
        multAfter: Number((mult * xMultProduct).toFixed(2)),
        highlightColor: stepMultX > 1 ? 'purple' : stepDeltaMult > 0 ? 'red' : 'blue',
      });
    }
  };

  scoreSingleCard(playerCard, true, playerRetriggers);
  if (rivalCard) {
    scoreSingleCard(rivalCard, false, rivalRetriggers);
  }

  let cardsDestroyedCount = 0;

  // Cristal breakage check (1/4 chance after scoring)
  if (
    playerCard.material === 'cristal' &&
    !isCardDebilitated(playerCard, round.bossId) &&
    Math.random() < 0.25
  ) {
    brokenCardIds.push(playerCard.id);
    cardsDestroyedCount += 1;
    updatedDeck = updatedDeck.filter((c) => c.id !== playerCard.id);
    steps.push({
      id: makeUid('step'),
      sourceType: 'card',
      sourceId: playerCard.id,
      label: `¡Cristal roto! (${RANK_NAMES[playerCard.rank]} de ${SUIT_NAMES[playerCard.suit]})`,
      chipsAfter: chips,
      multAfter: Number((mult * xMultProduct).toFixed(2)),
      highlightColor: 'red',
      brokenCardId: playerCard.id,
    });
  }

  // Acero cards held in hand + Mano Fantasma activating all Materials & Seals in hand
  const manoFantasmaCopies = countActiveJoker(updatedJokers, 'mano_fantasma', round.bossId);
  for (const handCard of remainingHand) {
    if (isCardDebilitated(handCard, round.bossId)) continue;
    if (handCard.material === 'acero') {
      const reps = 1 + manoFantasmaCopies;
      for (let r = 0; r < reps; r++) {
        xMultProduct *= 1.5;
        steps.push({
          id: makeUid('step'),
          sourceType: 'hand_card',
          sourceId: handCard.id,
          label: `${r > 0 ? 'Mano Fantasma · ' : ''}Acero en mano (${RANK_NAMES[handCard.rank]})`,
          multX: 1.5,
          chipsAfter: chips,
          multAfter: Number((mult * xMultProduct).toFixed(2)),
          highlightColor: 'amber',
        });
      }
    }
    if (manoFantasmaCopies > 0 && (handCard.material !== 'none' || handCard.seal !== 'none')) {
      const handReps = (handCard.seal === 'rojo' ? 2 : 1) * manoFantasmaCopies;
      for (let r = 0; r < handReps; r++) {
        let dMult = 0;
        let mX = 1;
        let dDob = 0;
        if (handCard.material === 'oro') {
          doblonesEarned += 3;
          dDob += 3;
        } else if (handCard.material === 'nacarada') {
          mult += 12;
          dMult += 12;
        } else if (handCard.material === 'cristal') {
          xMultProduct *= 2;
          mX *= 2;
        }
        if (handCard.seal === 'dorado') {
          doblonesEarned += 2;
          dDob += 2;
        }
        if (dMult > 0 || mX > 1 || dDob > 0) {
          steps.push({
            id: makeUid('step'),
            sourceType: 'hand_card',
            sourceId: handCard.id,
            label: `Mano Fantasma (${RANK_NAMES[handCard.rank]} de ${SUIT_NAMES[handCard.suit]})`,
            deltaMult: dMult > 0 ? dMult : undefined,
            multX: mX > 1 ? mX : undefined,
            deltaDoblones: dDob > 0 ? dDob : undefined,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'purple',
          });
        }
      }
    }
  }

  // Automatic Arrastre x1.5 Mult
  if (arrastre) {
    xMultProduct *= 1.5;
    steps.push({
      id: makeUid('step'),
      sourceType: 'arrastre',
      label: 'Fase de Arrastre',
      multX: 1.5,
      chipsAfter: chips,
      multAfter: Number((mult * xMultProduct).toFixed(2)),
      highlightColor: 'amber',
    });
  }

  // Evaluate Parroquianos left-to-right (supporting El Imitador!)
  const cardsInBaza = rivalCard ? [playerCard, rivalCard] : [playerCard];
  const upgradedCountInDeck = updatedDeck.filter(
    (c) => c.material !== 'none' || c.seal !== 'none',
  ).length;

  updatedJokers = updatedJokers.map((joker, idx) => {
    const def = JOKER_CATALOG[joker.id];
    if (isJokerDebilitated(idx, round.bossId)) {
      steps.push({
        id: makeUid('step'),
        sourceType: 'joker',
        sourceId: joker.uid,
        label: `${def.name} (Debilitado por El Inquisidor)`,
        chipsAfter: chips,
        multAfter: Number((mult * xMultProduct).toFixed(2)),
        highlightColor: 'red',
      });
      return joker;
    }

    const isImitator = joker.id === 'el_imitador';
    const copiedJoker = isImitator ? updatedJokers[idx + 1] : undefined;
    const activeId = getEffectiveJokerIdAt(updatedJokers, idx);
    if (!activeId) return joker;

    const labelPrefix = isImitator ? `El Imitador (${JOKER_CATALOG[activeId].name})` : def.name;
    const stateRef = isImitator && copiedJoker ? copiedJoker : joker;

    switch (activeId) {
      case 'el_abuelo': {
        mult += 5;
        steps.push({
          id: makeUid('step'),
          sourceType: 'joker',
          sourceId: joker.uid,
          label: labelPrefix,
          deltaMult: 5,
          chipsAfter: chips,
          multAfter: Number((mult * xMultProduct).toFixed(2)),
          highlightColor: 'red',
        });
        break;
      }
      case 'siete_muestra': {
        if (stateRef.bonusMult > 0) {
          mult += stateRef.bonusMult;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            deltaMult: stateRef.bonusMult,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'red',
          });
        }
        break;
      }
      case 'las_cuarenta': {
        const hasCuarentaInHand = SUITS.some((suit) => {
          if (round.bossId === 'ciego_oros' && suit === 'oros') return false;
          const suitIsTrump =
            (round.trumpSuit !== null && suit === round.trumpSuit) ||
            (hasActiveJoker(updatedJokers, 'doble_triunfo', round.bossId) && suit === 'oros');
          if (!suitIsTrump) return false;
          return (
            remainingHand.some((c) => c.suit === suit && c.rank === 12) &&
            remainingHand.some((c) => c.suit === suit && c.rank === 11)
          );
        });
        if (hasCuarentaInHand) {
          xMultProduct *= 3;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            multX: 3,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'amber',
          });
        }
        break;
      }
      case 'fiebre_oro': {
        const orosCount = cardsInBaza.filter(
          (c) => c.suit === 'oros' && !isCardDebilitated(c, round.bossId),
        ).length;
        if (orosCount > 0) {
          const addC = 25 * orosCount;
          chips += addC;
          doblonesEarned += orosCount;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            deltaChips: addC,
            deltaDoblones: orosCount,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'amber',
          });
        }
        break;
      }
      case 'el_tahur': {
        const wonMult = Math.random() < 1 / 3;
        const destroyed = Math.random() < 1 / 6;
        if (wonMult) {
          xMultProduct *= 3;
        }
        if (destroyed && !brokenCardIds.includes(playerCard.id)) {
          destroyedPlayedCard = true;
          cardsDestroyedCount += 1;
          updatedDeck = updatedDeck.filter((c) => c.id !== playerCard.id);
        }
        if (wonMult || destroyed) {
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: `${labelPrefix}${destroyed ? ' (¡Carta destruida!)' : ''}`,
            multX: wonMult ? 3 : undefined,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: destroyed ? 'red' : 'amber',
          });
        }
        break;
      }
      case 'borracho_taberna': {
        if (run.doblones <= 0) {
          mult += 18;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            deltaMult: 18,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'red',
          });
        }
        break;
      }
      case 'carta_blanca': {
        const whiteCount = cardsInBaza.filter(
          (c) => c.rank >= 2 && c.rank <= 7 && !isCardDebilitated(c, round.bossId),
        ).length;
        if (whiteCount > 0) {
          const addC = 30 * whiteCount;
          chips += addC;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            deltaChips: addC,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'blue',
          });
        }
        break;
      }
      case 'el_prestamista': {
        if (run.doblones < 0) {
          xMultProduct *= 1.5;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            multX: 1.5,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'amber',
          });
        }
        break;
      }
      case 'puro_arrastre': {
        const updated =
          !isImitator && arrastre
            ? { ...joker, xMultBonus: Number((joker.xMultBonus + 0.25).toFixed(2)) }
            : joker;
        const refX = isImitator ? stateRef.xMultBonus + (arrastre ? 0.25 : 0) : updated.xMultBonus;
        const totalX = Number((1 + refX).toFixed(2));
        if (totalX > 1) {
          xMultProduct *= totalX;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: `${labelPrefix}${arrastre ? ' (+0.25x)' : ''}`,
            multX: totalX,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'amber',
          });
        }
        return updated;
      }
      case 'rey_mesa': {
        const kings = remainingHand.filter(
          (c) => c.rank === 12 && !isCardDebilitated(c, round.bossId),
        ).length;
        if (kings > 0) {
          const multFactor = Number(Math.pow(1.5, kings).toFixed(2));
          xMultProduct *= multFactor;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: `${labelPrefix} (${kings} Rey${kings > 1 ? 'es' : ''})`,
            multX: multFactor,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'amber',
          });
        }
        break;
      }
      case 'as_manga': {
        if (remainingHand.length === 0 && mazoRemaining === 0) {
          xMultProduct *= 4;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            multX: 4,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'purple',
          });
        }
        break;
      }
      case 'croupier_corrupto': {
        if (stateRef.bonusMult > 0) {
          mult += stateRef.bonusMult;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            deltaMult: stateRef.bonusMult,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'red',
          });
        }
        break;
      }
      case 'coleccionista': {
        if (upgradedCountInDeck > 0) {
          const addM = upgradedCountInDeck * 4;
          mult += addM;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: `${labelPrefix} (${upgradedCountInDeck} mej.)`,
            deltaMult: addM,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'red',
          });
        }
        break;
      }
      case 'el_mesonero': {
        const nextBonus = (isImitator ? stateRef.bonusMult : joker.bonusMult) + 4;
        mult += nextBonus;
        steps.push({
          id: makeUid('step'),
          sourceType: 'joker',
          sourceId: joker.uid,
          label: `${labelPrefix} (Racha)`,
          deltaMult: nextBonus,
          chipsAfter: chips,
          multAfter: Number((mult * xMultProduct).toFixed(2)),
          highlightColor: 'amber',
        });
        return isImitator ? joker : { ...joker, bonusMult: nextBonus };
      }
      case 'rey_loco': {
        if ((playerCard.rank === 12 || playerCard.rank === 11) && !isCardDebilitated(playerCard, round.bossId)) {
          chips += 25;
          xMultProduct *= 1.5;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            deltaChips: 25,
            multX: 1.5,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'purple',
          });
        }
        break;
      }
      case 'furia_tablero': {
        const gainX = cardsDestroyedCount * 0.5;
        const nextBonusX = Number(((isImitator ? stateRef.xMultBonus : joker.xMultBonus) + gainX).toFixed(2));
        const totalX = Number((1 + nextBonusX).toFixed(2));
        if (totalX > 1) {
          xMultProduct *= totalX;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            multX: totalX,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'purple',
          });
        }
        return isImitator ? joker : { ...joker, xMultBonus: nextBonusX };
      }
      case 'el_cantaor': {
        if (stateRef.bonusMult > 0) {
          mult += stateRef.bonusMult;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: labelPrefix,
            deltaMult: stateRef.bonusMult,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'amber',
          });
        }
        break;
      }
      case 'caos_mazo': {
        if (rivalCard && (playerCard.material !== 'none' || playerCard.seal !== 'none')) {
          const cloneCard: PlayingCardData = {
            ...rivalCard,
            id: makeUid(`chaos_${rivalCard.suit}_${rivalCard.rank}`),
            material: pickRandom(['oro', 'cristal', 'acero', 'nacarada']),
            seal: Math.random() < 0.4 ? pickRandom(['rojo', 'dorado']) : 'none',
          };
          updatedDeck.push(cloneCard);
        }
        if (updatedDeck.length > 40) {
          xMultProduct *= 2.5;
          steps.push({
            id: makeUid('step'),
            sourceType: 'joker',
            sourceId: joker.uid,
            label: `${labelPrefix} (${updatedDeck.length} cartas)`,
            multX: 2.5,
            chipsAfter: chips,
            multAfter: Number((mult * xMultProduct).toFixed(2)),
            highlightColor: 'purple',
          });
        }
        break;
      }
      default:
        break;
    }
    return joker;
  });

  // If Cristal or Tahúr destroyed cards AFTER Furia del Tablero in order, still scale any Furia del Tablero not yet updated?
  // Already handled above because cardsDestroyedCount is computed from Cristal before jokers; if Tahúr destroys after Furia, grant +0.5x cleanly!
  if (cardsDestroyedCount > 0) {
    // Already included for Cristal; check if Tahúr destroyed a card after Furia was evaluated
    // Safe fallback: if destroyedPlayedCard happened, boost furia_tablero instances that ran before Tahúr
    if (destroyedPlayedCard) {
      const tahurIdx = updatedJokers.findIndex((j) => j.id === 'el_tahur');
      updatedJokers = updatedJokers.map((j, idx) =>
        j.id === 'furia_tablero' && idx < tahurIdx
          ? { ...j, xMultBonus: Number((j.xMultBonus + 0.5).toFixed(2)) }
          : j,
      );
    }
  }

  const finalPoints = Math.round(chips * mult * xMultProduct);
  steps.push({
    id: makeUid('step'),
    sourceType: 'total',
    label: `${bazaInfo.name} · Total de Baza`,
    chipsAfter: chips,
    multAfter: Number((mult * xMultProduct).toFixed(2)),
    highlightColor: 'emerald',
  });

  return {
    playerWon: true,
    bazaType,
    bazaLabel: bazaInfo.name,
    synergyLabel,
    steps,
    finalPoints,
    doblonesEarned,
    brokenCardIds,
    destroyedPlayedCard,
    updatedDeck,
    updatedJokers,
  };
}

export function drawReplacementCards(
  round: RoundState,
  winner: 'player' | 'rival',
): RoundState {
  const drawPile = [...round.drawPile];
  let muestra = round.muestra;
  let muestraTaken = round.muestraTaken;
  const playerHand = [...round.playerHand];
  const rivalHand = [...round.rivalHand];

  const drawOne = (): PlayingCardData | null => {
    if (drawPile.length > 0) {
      return drawPile.pop() || null;
    }
    if (muestra && !muestraTaken) {
      muestraTaken = true;
      return muestra;
    }
    return null;
  };

  if (winner === 'player') {
    const c1 = drawOne();
    if (c1) playerHand.push(c1);
    const c2 = drawOne();
    if (c2) rivalHand.push(c2);
  } else {
    const c1 = drawOne();
    if (c1) rivalHand.push(c1);
    const c2 = drawOne();
    if (c2) playerHand.push(c2);
  }

  return {
    ...round,
    drawPile,
    muestra,
    muestraTaken,
    playerHand,
    rivalHand,
  };
}

export function applyConsumable(
  run: RunState,
  consumableUid: string,
  targetCardIds: string[],
  previewCards?: PlayingCardData[],
): {
  ok: boolean;
  message: string;
  updatedRun: RunState;
} {
  const consIdx = run.consumables.findIndex((c) => c.uid === consumableUid);
  if (consIdx === -1) {
    return { ok: false, message: 'Consumible no encontrado.', updatedRun: run };
  }
  const cons = run.consumables[consIdx];
  const def = CONSUMABLE_CATALOG[cons.id];

  let nextRun: RunState = {
    ...run,
    playerDeck: run.playerDeck.map((c) => ({ ...c })),
    jokers: run.jokers.map((j) => ({ ...j })),
    consumables: run.consumables.filter((c) => c.uid !== consumableUid),
    bazaLevels: { ...run.bazaLevels },
    round: run.round
      ? {
          ...run.round,
          playerHand: run.round.playerHand.map((c) => ({ ...c })),
          drawPile: run.round.drawPile.map((c) => ({ ...c })),
        }
      : null,
  };

  if (def.category === 'regla' && def.bazaTarget) {
    nextRun.bazaLevels[def.bazaTarget] = (nextRun.bazaLevels[def.bazaTarget] || 1) + 1;
    return {
      ok: true,
      message: `${def.name}: ${BAZA_TYPES[def.bazaTarget].name} sube a Nivel ${nextRun.bazaLevels[def.bazaTarget]}.`,
      updatedRun: nextRun,
    };
  }

  if (cons.id === 'pacto_sangre') {
    let count = 0;
    nextRun.playerDeck = nextRun.playerDeck.map((c) => {
      if (c.rank === 1) {
        count += 1;
        return { ...c, material: 'cristal' };
      }
      return c;
    });
    if (nextRun.round) {
      nextRun.round.playerHand = nextRun.round.playerHand.map((c) =>
        c.rank === 1 ? { ...c, material: 'cristal' } : c,
      );
      nextRun.round.drawPile = nextRun.round.drawPile.map((c) =>
        c.rank === 1 ? { ...c, material: 'cristal' } : c,
      );
    }
    return {
      ok: true,
      message: `Pacto de Sangre: ${count} Ases convertidos en Cristal.`,
      updatedRun: nextRun,
    };
  }

  if (cons.id === 'pacto_ambicion') {
    if (nextRun.jokers.length >= nextRun.maxJokers) {
      return {
        ok: false,
        message: 'No tienes huecos libres de Parroquiano para Ambición.',
        updatedRun: run,
      };
    }
    const rarePool = ALL_JOKER_IDS.filter(
      (id) =>
        JOKER_CATALOG[id].rarity === 'Raro' &&
        !nextRun.jokers.some((j) => j.id === id),
    );
    const chosenId = pickRandom(
      rarePool.length > 0 ? rarePool : ALL_JOKER_IDS.filter((id) => JOKER_CATALOG[id].rarity === 'Raro'),
    );
    nextRun.jokers.push({
      uid: makeUid('joker'),
      id: chosenId,
      bonusMult: 0,
      xMultBonus: 0,
      sellValue: Math.max(1, Math.floor(JOKER_CATALOG[chosenId].cost / 2)),
    });
    nextRun.doblones = 0;
    return {
      ok: true,
      message: `Ambición: obtienes a ${JOKER_CATALOG[chosenId].name}, tus Doblones pasan a 0.`,
      updatedRun: nextRun,
    };
  }

  if (cons.id === 'pacto_clonacion') {
    if (nextRun.jokers.length === 0) {
      return {
        ok: false,
        message: 'Necesitas al menos 1 Parroquiano para usar Clonación.',
        updatedRun: run,
      };
    }
    const chosen = pickRandom(nextRun.jokers);
    const clone: JokerInstance = { ...chosen, uid: makeUid('joker') };
    nextRun.jokers = [{ ...chosen }, clone];
    return {
      ok: true,
      message: `Clonación: ${JOKER_CATALOG[chosen.id].name} ha sido duplicado; el resto desaparece.`,
      updatedRun: nextRun,
    };
  }

  if (cons.id === 'pacto_caos') {
    const mats: CardMaterial[] = ['oro', 'cristal', 'acero', 'nacarada'];
    const seals: CardSeal[] = ['rojo', 'dorado', 'none'];
    const targetIndices = new Set(
      shuffleArray(nextRun.playerDeck.map((_, idx) => idx)).slice(0, Math.min(6, nextRun.playerDeck.length)),
    );
    const mutatedIds = new Set<string>();
    nextRun.playerDeck = nextRun.playerDeck.map((c, idx) => {
      if (!targetIndices.has(idx)) return c;
      mutatedIds.add(c.id);
      return {
        ...c,
        material: pickRandom(mats),
        seal: pickRandom(seals),
      };
    });
    if (nextRun.round) {
      const syncMut = (c: PlayingCardData) => {
        if (!mutatedIds.has(c.id)) return c;
        return nextRun.playerDeck.find((d) => d.id === c.id) || c;
      };
      nextRun.round.playerHand = nextRun.round.playerHand.map(syncMut);
      nextRun.round.drawPile = nextRun.round.drawPile.map(syncMut);
    }
    nextRun.doblones += 15;
    if (nextRun.consumables.length < nextRun.maxConsumables) {
      const bonusCons = pickRandom(CONJURO_IDS);
      nextRun.consumables.push({
        uid: makeUid('cons'),
        id: bonusCons,
        sellValue: Math.max(1, Math.floor(CONSUMABLE_CATALOG[bonusCons].cost / 2)),
      });
    }
    return {
      ok: true,
      message: 'Pacto del Caos: 6 cartas alteradas, +15 Doblones y +1 Conjuro.',
      updatedRun: nextRun,
    };
  }

  if (cons.id === 'pacto_leyenda') {
    if (nextRun.jokers.length >= nextRun.maxJokers) {
      return {
        ok: false,
        message: 'No tienes huecos libres de Parroquiano para Pacto Legendario.',
        updatedRun: run,
      };
    }
    const legendPool = ALL_JOKER_IDS.filter(
      (id) =>
        JOKER_CATALOG[id].rarity === 'Legendario' &&
        !nextRun.jokers.some((j) => j.id === id),
    );
    const chosenId = pickRandom(
      legendPool.length > 0
        ? legendPool
        : ALL_JOKER_IDS.filter((id) => JOKER_CATALOG[id].rarity === 'Legendario'),
    );
    nextRun.jokers.push({
      uid: makeUid('joker'),
      id: chosenId,
      bonusMult: 0,
      xMultBonus: 0,
      sellValue: Math.max(1, Math.floor(JOKER_CATALOG[chosenId].cost / 2)),
    });
    const toDestroy = shuffleArray(nextRun.playerDeck.map((c) => c.id)).slice(
      0,
      Math.min(4, Math.max(0, nextRun.playerDeck.length - 8)),
    );
    const destroySet = new Set(toDestroy);
    nextRun.playerDeck = nextRun.playerDeck.filter((c) => !destroySet.has(c.id));
    if (nextRun.round) {
      nextRun.round.playerHand = nextRun.round.playerHand.filter((c) => !destroySet.has(c.id));
      nextRun.round.drawPile = nextRun.round.drawPile.filter((c) => !destroySet.has(c.id));
    }
    if (toDestroy.length > 0) {
      nextRun.jokers = nextRun.jokers.map((j) =>
        j.id === 'furia_tablero'
          ? { ...j, xMultBonus: Number((j.xMultBonus + 0.5 * toDestroy.length).toFixed(2)) }
          : j,
      );
    }
    return {
      ok: true,
      message: `Pacto Legendario: invocas a ${JOKER_CATALOG[chosenId].name}; ${toDestroy.length} cartas destruidas.`,
      updatedRun: nextRun,
    };
  }

  // Targeted Conjuros
  if (def.targetCount > 0 && targetCardIds.length === 0) {
    return { ok: false, message: 'Selecciona las cartas objetivo primero.', updatedRun: run };
  }

  const limitedIds = targetCardIds.slice(0, def.targetCount);
  const mutateCardInAllPools = (
    cardId: string,
    mutator: (c: PlayingCardData) => PlayingCardData,
  ) => {
    nextRun.playerDeck = nextRun.playerDeck.map((c) => (c.id === cardId ? mutator(c) : c));
    if (nextRun.round) {
      nextRun.round.playerHand = nextRun.round.playerHand.map((c) =>
        c.id === cardId ? mutator(c) : c,
      );
      nextRun.round.drawPile = nextRun.round.drawPile.map((c) =>
        c.id === cardId ? mutator(c) : c,
      );
    }
    if (previewCards) {
      const idx = previewCards.findIndex((c) => c.id === cardId);
      if (idx !== -1) previewCards[idx] = mutator(previewCards[idx]);
    }
  };

  switch (cons.id) {
    case 'el_alquimista': {
      const targetSuit: Suit = nextRun.round?.trumpSuit ?? nextRun.round?.muestra?.suit ?? 'oros';
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => ({ ...c, suit: targetSuit }));
      }
      return {
        ok: true,
        message: `El Alquimista: cartas convertidas a ${SUIT_NAMES[targetSuit]}.`,
        updatedRun: nextRun,
      };
    }
    case 'toque_midas': {
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => ({ ...c, material: 'oro' }));
      }
      return { ok: true, message: 'Toque de Midas: carta bañada en Oro.', updatedRun: nextRun };
    }
    case 'espejo_roto': {
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => ({ ...c, material: 'cristal' }));
      }
      return { ok: true, message: 'Espejo Roto: carta convertida en Cristal.', updatedRun: nextRun };
    }
    case 'forja': {
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => ({ ...c, material: 'acero' }));
      }
      return { ok: true, message: 'Forja: carta reforzada en Acero.', updatedRun: nextRun };
    }
    case 'sello_real': {
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => ({ ...c, seal: 'rojo' }));
      }
      return { ok: true, message: 'Sello Real: Sello Rojo estampado.', updatedRun: nextRun };
    }
    case 'ritual_relampago': {
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => ({
          ...c,
          seal: 'dorado',
          bonusChips: c.bonusChips + 20,
        }));
      }
      return {
        ok: true,
        message: 'Ritual Dorado: Sello Dorado y +20 Fichas permanentes aplicados.',
        updatedRun: nextRun,
      };
    }
    case 'metamorfosis': {
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => {
          const idx = ASCENSO_ORDER.indexOf(c.rank);
          const nextRank =
            idx === -1 || idx === ASCENSO_ORDER.length - 1 ? c.rank : ASCENSO_ORDER[idx + 1];
          return { ...c, material: 'nacarada', rank: nextRank };
        });
      }
      return {
        ok: true,
        message: 'Metamorfosis: carta convertida en Nacarada (+12M) y rango mejorado.',
        updatedRun: nextRun,
      };
    }
    case 'ascenso': {
      for (const cid of limitedIds) {
        mutateCardInAllPools(cid, (c) => {
          const idx = ASCENSO_ORDER.indexOf(c.rank);
          if (idx === -1 || idx === ASCENSO_ORDER.length - 1) {
            return { ...c, bonusChips: c.bonusChips + 10 };
          }
          return { ...c, rank: ASCENSO_ORDER[idx + 1] };
        });
      }
      return { ok: true, message: 'Ascenso: rango mejorado.', updatedRun: nextRun };
    }
    case 'el_gemelo': {
      const src =
        nextRun.round?.playerHand.find((c) => c.id === limitedIds[0]) ||
        nextRun.playerDeck.find((c) => c.id === limitedIds[0]);
      if (!src) {
        return { ok: false, message: 'No se encontró la carta a duplicar.', updatedRun: run };
      }
      const copy: PlayingCardData = { ...src, id: makeUid(`card_${src.suit}_${src.rank}`) };
      nextRun.playerDeck.push(copy);
      if (nextRun.round) {
        nextRun.round.drawPile = shuffleArray([...nextRun.round.drawPile, { ...copy }]);
      }
      return {
        ok: true,
        message: `El Gemelo: copia de ${RANK_NAMES[src.rank]} de ${SUIT_NAMES[src.suit]} añadida al mazo.`,
        updatedRun: nextRun,
      };
    }
    case 'la_guillotina': {
      const idSet = new Set(limitedIds);
      const removed = nextRun.playerDeck.filter((c) => idSet.has(c.id)).length;
      nextRun.playerDeck = nextRun.playerDeck.filter((c) => !idSet.has(c.id));
      if (nextRun.round) {
        nextRun.round.playerHand = nextRun.round.playerHand.filter((c) => !idSet.has(c.id));
        const targetHandSize = getEffectiveHandSize(nextRun, nextRun.round.bossId);
        while (
          nextRun.round.playerHand.length < targetHandSize &&
          nextRun.round.drawPile.length > 0
        ) {
          const next = nextRun.round.drawPile.pop();
          if (next) nextRun.round.playerHand.push(next);
        }
      }
      if (removed > 0) {
        nextRun.jokers = nextRun.jokers.map((j) =>
          j.id === 'furia_tablero'
            ? { ...j, xMultBonus: Number((j.xMultBonus + 0.5 * removed).toFixed(2)) }
            : j,
        );
      }
      return {
        ok: true,
        message: `La Guillotina: ${limitedIds.length} carta(s) destruida(s) de tu baraja.`,
        updatedRun: nextRun,
      };
    }
    default:
      return { ok: false, message: 'Consumible no implementado.', updatedRun: run };
  }
}

function pickWeightedJoker(pool: JokerId[], hasLegendLicense: boolean): JokerId {
  if (!hasLegendLicense || pool.length <= 1) {
    return pickRandom(pool);
  }
  const weighted: JokerId[] = [];
  for (const id of pool) {
    const r = JOKER_CATALOG[id].rarity;
    const w = r === 'Legendario' ? 4 : r === 'Raro' ? 3 : r === 'Poco Común' ? 2 : 1;
    for (let k = 0; k < w; k++) weighted.push(id);
  }
  return pickRandom(weighted);
}

export function generateShopState(run: RunState): ShopState {
  const freeFirstVisit = run.activeTags.includes('tienda_gratis');
  const hasLegendLicense = run.vouchersOwned.includes('licencia_leyenda');
  const ownedJokerIds = new Set(run.jokers.map((j) => j.id));
  const availableJokers = ALL_JOKER_IDS.filter((id) => !ownedJokerIds.has(id));
  const allConsIds: ConsumableId[] = [...CONJURO_IDS, ...REGLA_IDS, ...PACTO_IDS];

  const applyDiscount = (rawCost: number) =>
    freeFirstVisit ? 0 : hasLegendLicense ? Math.max(1, Math.floor(rawCost * 0.8)) : rawCost;

  const items: ShopItem[] = [];
  for (let i = 0; i < 2; i++) {
    const isJoker = i === 0 || Math.random() < 0.65;
    if (isJoker && availableJokers.length > 0) {
      const remainingPool = availableJokers.filter((id) => !items.some((it) => it.itemId === id));
      if (remainingPool.length > 0) {
        const chosen = pickWeightedJoker(remainingPool, hasLegendLicense);
        items.push({
          uid: makeUid('shop_j'),
          kind: 'joker',
          itemId: chosen,
          cost: applyDiscount(JOKER_CATALOG[chosen].cost),
          sold: false,
        });
        continue;
      }
    }
    const chosenCons = pickRandom(allConsIds);
    items.push({
      uid: makeUid('shop_c'),
      kind: 'consumable',
      itemId: chosenCons,
      cost: applyDiscount(CONSUMABLE_CATALOG[chosenCons].cost),
      sold: false,
    });
  }

  const packPool: BoosterPackType[] = ['parroquianos', 'conjuros', 'reglas', 'baraja'];
  const chosenPackTypes = shuffleArray(packPool).slice(0, 2);
  const packMeta: Record<
    BoosterPackType,
    { name: string; description: string; cost: number }
  > = {
    parroquianos: {
      name: 'Sobre de Parroquianos',
      description: 'Elige 1 entre 3 Parroquianos para tu mesa.',
      cost: 6,
    },
    conjuros: {
      name: 'Sobre de Conjuros',
      description: 'Elige 1 entre 3 Conjuros o Pactos arcanos.',
      cost: 5,
    },
    reglas: {
      name: 'Sobre de Taberna',
      description: 'Elige 1 entre 3 Reglas de Taberna para subir tus bazas.',
      cost: 5,
    },
    baraja: {
      name: 'Sobre de Baraja',
      description: 'Elige 1 carta española mejorada (Material o Sello) para tu mazo.',
      cost: 4,
    },
  };

  const packs: ShopPack[] = chosenPackTypes.map((type) => ({
    uid: makeUid('pack'),
    type,
    name: packMeta[type].name,
    description: packMeta[type].description,
    cost: applyDiscount(packMeta[type].cost),
    opened: false,
  }));

  const unownedVouchers = (Object.keys(VOUCHER_CATALOG) as VoucherId[]).filter(
    (v) => !run.vouchersOwned.includes(v),
  );
  const voucherId = unownedVouchers.length > 0 ? pickRandom(unownedVouchers) : null;

  return {
    items,
    packs,
    voucherId,
    voucherBought: false,
    rerollCost: freeFirstVisit ? 0 : Math.max(1, 4 - run.rerollDiscount),
    freeFirstVisit,
  };
}

export function generatePackChoices(
  packType: BoosterPackType,
  run: RunState,
): {
  jokers?: JokerId[];
  consumables?: ConsumableId[];
  cards?: PlayingCardData[];
} {
  if (packType === 'parroquianos') {
    const owned = new Set(run.jokers.map((j) => j.id));
    const hasLegend = run.vouchersOwned.includes('licencia_leyenda');
    const available = ALL_JOKER_IDS.filter((id) => !owned.has(id));
    const picked: JokerId[] = [];
    while (picked.length < 3 && available.length > 0) {
      const choice = pickWeightedJoker(available, hasLegend);
      picked.push(choice);
      const idx = available.indexOf(choice);
      if (idx !== -1) available.splice(idx, 1);
    }
    return { jokers: picked };
  }
  if (packType === 'conjuros') {
    const pool = shuffleArray([...CONJURO_IDS, ...PACTO_IDS]);
    return { consumables: pool.slice(0, 3) };
  }
  if (packType === 'reglas') {
    const pool = shuffleArray([...REGLA_IDS]);
    return { consumables: pool.slice(0, 3) };
  }
  // Sobre de Baraja: 3 enhanced cards
  const materials: CardMaterial[] = ['oro', 'cristal', 'acero', 'nacarada', 'none'];
  const seals: CardSeal[] = ['rojo', 'dorado', 'none'];
  const cards: PlayingCardData[] = [];
  for (let i = 0; i < 3; i++) {
    const suit = pickRandom(SUITS);
    const rank = pickRandom(RANKS);
    let mat = pickRandom(materials);
    let seal = pickRandom(seals);
    if (mat === 'none' && seal === 'none') {
      mat = pickRandom(['oro', 'cristal', 'acero', 'nacarada']);
    }
    cards.push({
      id: makeUid(`pack_card_${suit}_${rank}`),
      suit,
      rank,
      material: mat,
      seal,
      bonusChips: Math.random() < 0.35 ? 10 : 0,
    });
  }
  return { cards };
}

export function canSpendDoblones(run: RunState, cost: number): boolean {
  const minBalance = hasActiveJoker(run.jokers, 'el_prestamista', null) ? -15 : 0;
  return run.doblones - cost >= minBalance;
}

export function calculateBlindPayout(run: RunState, blindType: BlindType): {
  baseReward: number;
  interest: number;
  tagBonus: number;
  total: number;
} {
  const baseReward = blindType === 'small' ? 3 : blindType === 'big' ? 4 : 6;
  const maxInterest = run.deckId === 'oros' ? 10 : 5;
  const interest = run.doblones > 0 ? Math.min(maxInterest, Math.floor(run.doblones / 5)) : 0;
  const tagBonus =
    blindType === 'boss' && run.activeTags.includes('doblones_jefe') ? 15 : 0;
  return {
    baseReward,
    interest,
    tagBonus,
    total: baseReward + interest + tagBonus,
  };
}

export function loadSaveFile(): SaveFileV1 {
  const fallback: SaveFileV1 = {
    version: 1,
    savedAt: Date.now(),
    screen: 'deck_select',
    run: null,
    records: { ...DEFAULT_RECORDS },
  };
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SaveFileV1>;
    if (!parsed || parsed.version !== 1) return fallback;

    const records: PersistentRecords = {
      highScoreRun: typeof parsed.records?.highScoreRun === 'number' ? parsed.records.highScoreRun : 0,
      bestBaza: typeof parsed.records?.bestBaza === 'number' ? parsed.records.bestBaza : 0,
      runsWon: typeof parsed.records?.runsWon === 'number' ? parsed.records.runsWon : 0,
      runsPlayed: typeof parsed.records?.runsPlayed === 'number' ? parsed.records.runsPlayed : 0,
      unlockedDecks: Array.isArray(parsed.records?.unlockedDecks)
        ? (parsed.records.unlockedDecks.filter((d) => d in STARTER_DECKS) as StarterDeckId[])
        : ['clasica'],
    };
    if (!records.unlockedDecks.includes('clasica')) {
      records.unlockedDecks.unshift('clasica');
    }

    const validRun =
      parsed.run &&
      typeof parsed.run === 'object' &&
      typeof parsed.run.ante === 'number' &&
      Array.isArray(parsed.run.playerDeck)
        ? parsed.run
        : null;

    const screen = validRun && parsed.screen ? parsed.screen : 'deck_select';

    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      screen,
      run: validRun,
      records,
    };
  } catch {
    return fallback;
  }
}

export function saveGameState(save: SaveFileV1): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify({ ...save, savedAt: Date.now() }));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateRecordsAndUnlocks(
  records: PersistentRecords,
  run: RunState,
  wonAnte8: boolean,
): PersistentRecords {
  const unlocked = new Set<StarterDeckId>(records.unlockedDecks);
  unlocked.add('clasica');
  if (run.ante >= 3 || run.bestSingleBaza >= 1000) {
    unlocked.add('oros');
  }
  if (run.ante >= 4 || run.bestSingleBaza >= 2000) {
    unlocked.add('caos');
  }
  if (run.ante >= 5 || wonAnte8 || records.runsWon > 0) {
    unlocked.add('sin_muestra');
  }
  if (run.ante >= 6 || run.bestSingleBaza >= 4000) {
    unlocked.add('arrastre_eterno');
  }
  if (wonAnte8 || records.runsWon > 0) {
    unlocked.add('cristal');
  }

  return {
    highScoreRun: Math.max(records.highScoreRun, run.totalPointsEarned),
    bestBaza: Math.max(records.bestBaza, run.bestSingleBaza),
    runsWon: records.runsWon + (wonAnte8 ? 1 : 0),
    runsPlayed: records.runsPlayed,
    unlockedDecks: Array.from(unlocked),
  };
}
