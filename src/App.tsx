import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Award,
  Check,
  Coins,
  Flame,
  Monitor,
  Music,
  RotateCcw,
  Sparkles,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import {
  BOSS_CATALOG,
  CONJURO_IDS,
  CONSUMABLE_CATALOG,
  JOKER_CATALOG,
  RANK_NAMES,
  SKIP_TAG_CATALOG,
  SUIT_NAMES,
  VOUCHER_CATALOG,
} from './data/catalog';
import {
  applyConsumable,
  calculateBlindPayout,
  canSpendDoblones,
  canSwapSevenWithMuestra,
  chooseRivalCard,
  createNewRun,
  doesCardBeat,
  drawReplacementCards,
  evaluateBazaScore,
  generatePackChoices,
  generateShopState,
  getAvailableCantos,
  getCantoScaledPoints,
  getCardsRemainingInMazo,
  getLegalCards,
  hasActiveJoker,
  isArrastreActive,
  isCardDebilitated,
  isCardTrump,
  isJokerDebilitated,
  loadSaveFile,
  makeUid,
  pickRandom,
  saveGameState,
  shuffleArray,
  startRound,
  updateRecordsAndUnlocks,
} from './engine/gameEngine';
import { usePWAInstall } from './services/pwa';
import { CardBackArt, SuitGlyph } from './svg/CardArt';
import { ConsumableArtworkSvg, KofiCupSvg } from './svg/ItemArt';
import type {
  BazaTypeId,
  ConsumableId,
  GameScreen,
  JokerId,
  JokerInstance,
  PersistentRecords,
  PlayingCardData,
  RoundState,
  RunState,
  ShopPack,
  StarterDeckId,
  Suit,
} from './types';
import { BlindSelector } from './ui/BlindSelector';
import { DeckSelectScreen } from './ui/DeckSelectScreen';
import { JokerSlot } from './ui/JokerSlot';
import { KOFI_URL, KofiToast } from './ui/KofiToast';
import {
  BazaTypesPanel,
  DeckViewerPanel,
  HowToPlayModal,
  IOSInstallModal,
  ModalShell,
  RunEndScreen,
} from './ui/Modals';
import { PlayingCard } from './ui/PlayingCard';
import { ActivePackModal, ShopView } from './ui/ShopView';
import { DesktopSidebar, MobileHeaderAndTabs, MobileTab } from './ui/SidebarHUD';

const THEME_KEY = 'briscatro_xiviot_theme';
const CRT_KEY = 'briscatro_xiviot_crt';

interface GoldParticle {
  id: number;
  tx: string;
  ty: string;
  rot: string;
  size: number;
  color: string;
}

export default function App() {
  const initialSave = useMemo(() => loadSaveFile(), []);
  const [screen, setScreen] = useState<GameScreen>(initialSave.screen);
  const [run, setRun] = useState<RunState | null>(initialSave.run);
  const [records, setRecords] = useState<PersistentRecords>(initialSave.records);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  });
  const [crtEnabled, setCrtEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CRT_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  const [mobileTab, setMobileTab] = useState<MobileTab>('mesa');
  const [modalView, setModalView] = useState<'deck' | 'bazas' | null>(null);
  const [mobileInspectJoker, setMobileInspectJoker] = useState<JokerInstance | null>(null);

  // Scoring animation & juicy feedback state
  const [isResolving, setIsResolving] = useState(false);
  const [revealRivalCard, setRevealRivalCard] = useState(false);
  const [liveChips, setLiveChips] = useState(0);
  const [liveMult, setLiveMult] = useState(1);
  const [liveBazaLabel, setLiveBazaLabel] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [popMap, setPopMap] = useState<Record<string, string>>({});
  const [shakeMode, setShakeMode] = useState<'none' | 'sm' | 'lg'>('none');
  const [particles, setParticles] = useState<GoldParticle[]>([]);
  const [scoreBurst, setScoreBurst] = useState<{
    id: number;
    points: number;
    label: string;
  } | null>(null);
  const [tableBanner, setTableBanner] = useState<string | null>(null);

  // Targeting state for Conjuros in hand
  const [targetingConsUid, setTargetingConsUid] = useState<string | null>(null);
  const [selectedHandIds, setSelectedHandIds] = useState<string[]>([]);

  // Shop state
  const [payoutInfo, setPayoutInfo] = useState<{
    baseReward: number;
    interest: number;
    tagBonus: number;
    total: number;
  } | null>(null);
  const [shopStatus, setShopStatus] = useState<string | null>(null);
  const [activePack, setActivePack] = useState<ActivePackModal | null>(null);

  // Drag & drop joker index
  const dragJokerIndexRef = useRef<number | null>(null);
  const activeTimersRef = useRef<number[]>([]);

  const clearActiveTimers = () => {
    for (const t of activeTimersRef.current) {
      window.clearTimeout(t);
    }
    activeTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearActiveTimers();
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(CRT_KEY, crtEnabled ? '1' : '0');
    } catch {
      // ignore
    }
  }, [crtEnabled]);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const unlock = () => soundEngine.unlock();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Auto-save whenever run, screen, or records change (except mid-animation table cards)
  useEffect(() => {
    saveGameState({
      version: 1,
      savedAt: Date.now(),
      screen,
      run,
      records,
    });
  }, [screen, run, records]);

  const handleInstallPwa = async () => {
    soundEngine.playButtonClick();
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSModal(true);
    }
  };

  const canShowInstallBtn = !isInstalled && (isInstallable || isIOS);

  const spawnGoldParticles = (tier: 'sm' | 'md' | 'lg' = 'lg') => {
    const palette =
      tier === 'lg'
        ? ['#fbbf24', '#f59e0b', '#fb7185', '#34d399', '#38bdf8', '#c084fc']
        : tier === 'md'
          ? ['#fbbf24', '#f59e0b', '#34d399', '#38bdf8']
          : ['#fbbf24', '#f59e0b', '#fde68a'];
    const count = tier === 'lg' ? 32 : tier === 'md' ? 20 : 12;
    const baseDist = tier === 'lg' ? 85 : tier === 'md' ? 60 : 40;
    const spanDist = tier === 'lg' ? 155 : tier === 'md' ? 115 : 85;
    const list: GoldParticle[] = Array.from({ length: count }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.28;
      const dist = baseDist + Math.random() * spanDist;
      return {
        id: Date.now() + idx,
        tx: `${Math.round(Math.cos(angle) * dist)}px`,
        ty: `${Math.round(Math.sin(angle) * dist - 30)}px`,
        rot: `${Math.round((Math.random() - 0.5) * 380)}deg`,
        size: 6 + Math.round(Math.random() * (tier === 'lg' ? 7 : 5)),
        color: palette[idx % palette.length],
      };
    });
    setParticles(list);
    const tid = window.setTimeout(() => setParticles([]), 1200);
    activeTimersRef.current.push(tid);
  };

  // Start a brand-new run
  const handleStartNewRun = (deckId: StarterDeckId) => {
    clearActiveTimers();
    soundEngine.playButtonClick();
    const freshRun = createNewRun(deckId);
    setRun(freshRun);
    setRecords((prev) => ({ ...prev, runsPlayed: prev.runsPlayed + 1 }));
    setLiveChips(0);
    setLiveMult(1);
    setLiveBazaLabel(null);
    setTableBanner(null);
    setTargetingConsUid(null);
    setSelectedHandIds([]);
    setPayoutInfo(null);
    setScreen('blind_select');
  };

  const handleResumeRun = () => {
    if (!run) return;
    soundEngine.playButtonClick();
    if (run.round) {
      setScreen('playing');
    } else if (run.shop) {
      setScreen('shop');
    } else {
      setScreen('blind_select');
    }
  };

  const handleStartBlind = (blindIndex: 0 | 1 | 2) => {
    if (!run) return;
    clearActiveTimers();
    const nextRun = startRound(run, blindIndex);
    if (blindIndex === 2) {
      soundEngine.playBossAlert();
    } else {
      soundEngine.playCardDeal(0);
      soundEngine.playCardDeal(1);
      soundEngine.playCardDeal(2);
    }
    setRun(nextRun);
    setIsResolving(false);
    setRevealRivalCard(false);
    setLiveChips(0);
    setLiveMult(1);
    setLiveBazaLabel(null);
    setScoreBurst(null);
    setTableBanner(null);
    setTargetingConsUid(null);
    setSelectedHandIds([]);
    setMobileTab('mesa');
    setScreen('playing');
  };

  const handleSkipSmallBlind = () => {
    if (!run) return;
    soundEngine.playCoinClink(2);
    const tag = run.smallSkipTag;
    let nextRun: RunState = {
      ...run,
      currentBlindIndex: 1,
      jokers: [...run.jokers],
      bazaLevels: { ...run.bazaLevels },
      activeTags: [...run.activeTags],
    };

    if (tag === 'parroquiano_raro') {
      if (nextRun.jokers.length < nextRun.maxJokers) {
        const rareIds = (Object.keys(JOKER_CATALOG) as JokerId[]).filter(
          (id) =>
            JOKER_CATALOG[id].rarity === 'Raro' &&
            !nextRun.jokers.some((j) => j.id === id),
        );
        if (rareIds.length > 0) {
          const picked = pickRandom(rareIds);
          nextRun.jokers.push({
            uid: makeUid('joker'),
            id: picked,
            bonusMult: 0,
            xMultBonus: 0,
            sellValue: Math.max(1, Math.floor(JOKER_CATALOG[picked].cost / 2)),
          });
        }
      }
    } else if (tag === 'mejora_baza_gratis') {
      const types: BazaTypeId[] = shuffleArray(['blanca', 'figuras', 'brisca', 'fallo', 'arrastre']);
      nextRun.bazaLevels[types[0]] += 1;
      nextRun.bazaLevels[types[1]] += 1;
    } else {
      nextRun.activeTags.push(tag);
    }

    setTableBanner(`Etiqueta reclamada: ${SKIP_TAG_CATALOG[tag].name}`);
    setRun(nextRun);
  };

  const finishBlindAndCashOut = useCallback(
    (currentRun: RunState, round: RoundState) => {
      const isBoss = round.blindType === 'boss';
      const payout = calculateBlindPayout(currentRun, round.blindType);

      let nextJokers = currentRun.jokers;
      let nextConsumables = [...currentRun.consumables];
      let extraMsg: string | null = null;

      // La Cartomante: 1 random Conjuro on defeating Boss Blind if slot free
      if (
        isBoss &&
        hasActiveJoker(nextJokers, 'la_cartomante', round.bossId) &&
        nextConsumables.length < currentRun.maxConsumables
      ) {
        const conjId = pickRandom(CONJURO_IDS);
        nextConsumables.push({
          uid: makeUid('cons'),
          id: conjId,
          sellValue: Math.max(1, Math.floor(CONSUMABLE_CATALOG[conjId].cost / 2)),
        });
        extraMsg = `La Cartomante creó ${CONSUMABLE_CATALOG[conjId].name}.`;
      }

      const nextActiveTags = currentRun.activeTags.filter((t) =>
        isBoss ? t !== 'doblones_jefe' : true,
      );

      let updatedRun: RunState = {
        ...currentRun,
        doblones: currentRun.doblones + payout.total,
        jokers: nextJokers,
        consumables: nextConsumables,
        activeTags: nextActiveTags,
        round: null,
      };

      const updatedRecords = updateRecordsAndUnlocks(
        records,
        updatedRun,
        isBoss && updatedRun.ante === 8 && !updatedRun.endlessMode,
      );
      setRecords(updatedRecords);

      // Check Ante 8 Victory
      if (isBoss && updatedRun.ante === 8 && !updatedRun.endlessMode) {
        soundEngine.playVictory();
        setRun(updatedRun);
        setScreen('victory');
        return;
      }

      // Advance blind or ante and open La Taberna
      const shop = generateShopState(updatedRun);
      updatedRun = {
        ...updatedRun,
        activeTags: updatedRun.activeTags.filter((t) => t !== 'tienda_gratis'),
        shop,
      };

      soundEngine.playCoinClink(3);
      setPayoutInfo(payout);
      setShopStatus(extraMsg);
      setRun(updatedRun);
      setScreen('shop');
    },
    [records],
  );

  // Core Trick Resolution Engine with Juicy Step-by-Step Playback
  const resolveTableTrick = useCallback(
    (snapshotRun: RunState, snapshotRound: RoundState) => {
      const pCard = snapshotRound.tablePlayerCard;
      const rCard = snapshotRound.tableRivalCard;
      if (!pCard) return;

      setIsResolving(true);
      setRevealRivalCard(true);

      let playerWon = true;
      if (rCard) {
        const leadCard =
          snapshotRound.currentLeader === 'player' ? pCard : rCard;
        playerWon = doesCardBeat(
          pCard,
          rCard,
          leadCard.suit,
          snapshotRound.trumpSuit,
          snapshotRun.jokers,
          snapshotRound.bossId,
          snapshotRound.currentLeader === 'player',
        );
      }

      const resolution = evaluateBazaScore(
        snapshotRun,
        snapshotRound,
        pCard,
        rCard,
        playerWon,
      );

      // Apply Croupier Corrupto check if crossing targetScore for the first time
      const crossedTarget =
        playerWon &&
        !snapshotRound.blindClearedNotified &&
        snapshotRound.currentScore + resolution.finalPoints >= snapshotRound.targetScore;

      let finalJokers = resolution.updatedJokers;
      let extraCroupierMsg = '';
      if (crossedTarget && hasActiveJoker(finalJokers, 'croupier_corrupto', snapshotRound.bossId)) {
        const mazoLeft = getCardsRemainingInMazo(snapshotRound);
        const addMult = mazoLeft * 3;
        if (addMult > 0) {
          finalJokers = finalJokers.map((j, idx) =>
            j.id === 'croupier_corrupto' && !isJokerDebilitated(idx, snapshotRound.bossId)
              ? { ...j, bonusMult: j.bonusMult + addMult }
              : j,
          );
          extraCroupierMsg = ` · Croupier Corrupto +${addMult} Mult perm.`;
        }
      }

      const completeTrickCommit = () => {
        setHighlightedId(null);
        setPopMap({});

        setRun((latestRun) => {
          if (!latestRun || !latestRun.round) return latestRun;
          const r = latestRun.round;

          const newScore = r.currentScore + resolution.finalPoints;
          const newBazasWon = r.bazasWon + (playerWon ? 1 : 0);
          const minBalance = hasActiveJoker(finalJokers, 'el_prestamista', null) ? -15 : 0;
          const nextDoblones = Math.max(
            minBalance,
            latestRun.doblones + resolution.doblonesEarned,
          );

          const winner: 'player' | 'rival' = playerWon ? 'player' : 'rival';
          const nextWinStreak = playerWon ? (r.winStreak || 0) + 1 : 0;

          let cleanedRound: RoundState = {
            ...r,
            currentScore: newScore,
            tablePlayerCard: null,
            tableRivalCard: null,
            currentLeader: winner,
            turnOwner: winner,
            bazasPlayed: r.bazasPlayed + 1,
            bazasWon: newBazasWon,
            winStreak: nextWinStreak,
            doblonesEarnedInRound: r.doblonesEarnedInRound + resolution.doblonesEarned,
            blindClearedNotified: r.blindClearedNotified || newScore >= r.targetScore,
            lastBazaMessage: playerWon
              ? `${resolution.bazaLabel}: +${resolution.finalPoints.toLocaleString('es-ES')} pts${extraCroupierMsg}`
              : `El Rival gana la baza${resolution.doblonesEarned < 0 ? ' (-2 Doblones)' : ''}`,
          };

          cleanedRound = drawReplacementCards(cleanedRound, winner);

          const nextRun: RunState = {
            ...latestRun,
            doblones: nextDoblones,
            playerDeck: resolution.updatedDeck,
            jokers: finalJokers,
            totalBazasWon: latestRun.totalBazasWon + (playerWon ? 1 : 0),
            bestSingleBaza: Math.max(latestRun.bestSingleBaza, resolution.finalPoints),
            totalPointsEarned: latestRun.totalPointsEarned + resolution.finalPoints,
            round: cleanedRound,
          };

          setTableBanner(cleanedRound.lastBazaMessage);
          setIsResolving(false);
          setRevealRivalCard(false);

          // Check if round has ended (hand empty and mazo empty, OR playerHand empty)
          const roundEnded =
            cleanedRound.playerHand.length === 0 &&
            (getCardsRemainingInMazo(cleanedRound) === 0 || cleanedRound.rivalHand.length === 0);

          if (roundEnded) {
            if (cleanedRound.currentScore >= cleanedRound.targetScore) {
              const endTid = window.setTimeout(() => {
                finishBlindAndCashOut(nextRun, cleanedRound);
              }, 550);
              activeTimersRef.current.push(endTid);
            } else {
              soundEngine.playDefeat();
              const updRec = updateRecordsAndUnlocks(records, nextRun, false);
              setRecords(updRec);
              setScreen('game_over');
            }
          }

          return nextRun;
        });
      };

      if (!playerWon) {
        setLiveBazaLabel('Baza del Rival');
        setLiveChips(0);
        setLiveMult(1);
        const loseTid = window.setTimeout(() => {
          soundEngine.playCardPlay();
          completeTrickCommit();
        }, 580);
        activeTimersRef.current.push(loseTid);
        return;
      }

      // Sequential juicy step playback
      setLiveBazaLabel(resolution.bazaLabel);
      const steps = resolution.steps;
      const stepInterval = Math.min(260, Math.max(150, Math.floor(1400 / Math.max(1, steps.length))));

      steps.forEach((step, idx) => {
        const tid = window.setTimeout(() => {
          setLiveChips(step.chipsAfter);
          setLiveMult(step.multAfter);
          setHighlightedId(step.sourceId || null);

          if (step.sourceId) {
            const parts: string[] = [];
            if (step.deltaChips) parts.push(`+${step.deltaChips}F`);
            if (step.deltaMult) parts.push(`${step.deltaMult > 0 ? '+' : ''}${step.deltaMult}M`);
            if (step.multX) parts.push(`x${step.multX}`);
            if (step.deltaDoblones) parts.push(`+${step.deltaDoblones}D`);
            if (step.brokenCardId) parts.push('¡ROTO!');
            if (parts.length > 0) {
              setPopMap((prev) => ({ ...prev, [step.sourceId!]: parts.join(' ') }));
            }
          }

          if (step.brokenCardId) {
            soundEngine.playGlassBreak();
          } else if (step.sourceType === 'total') {
            const isHuge = resolution.finalPoints >= 5000;
            soundEngine.playMultImpact(isHuge);
            if ((snapshotRound.winStreak || 0) + 1 >= 3) {
              soundEngine.playStreakFire();
            }
            if (resolution.doblonesEarned > 0) {
              soundEngine.playCoinClink(resolution.doblonesEarned);
            }
            if (resolution.finalPoints > 0) {
              setScoreBurst({
                id: Date.now(),
                points: resolution.finalPoints,
                label: resolution.bazaLabel,
              });
              const burstTid = window.setTimeout(() => setScoreBurst(null), 1400);
              activeTimersRef.current.push(burstTid);
            }
            if (isHuge) {
              setShakeMode('lg');
              spawnGoldParticles('lg');
            } else if (resolution.finalPoints >= 2000) {
              setShakeMode('sm');
              spawnGoldParticles('md');
            } else if (resolution.finalPoints >= 500) {
              setShakeMode('sm');
              spawnGoldParticles('sm');
            } else if (resolution.finalPoints >= 400) {
              setShakeMode('sm');
            }
            const shakeTid = window.setTimeout(() => setShakeMode('none'), 450);
            activeTimersRef.current.push(shakeTid);
          } else {
            soundEngine.playScoreTick(idx, Boolean(step.deltaMult || step.multX));
          }
        }, 280 + idx * stepInterval);
        activeTimersRef.current.push(tid);
      });

      const finishDelay = 280 + steps.length * stepInterval + 420;
      const endTid = window.setTimeout(completeTrickCommit, finishDelay);
      activeTimersRef.current.push(endTid);
    },
    [finishBlindAndCashOut, records],
  );

  // Rival Auto-Lead when turnOwner === 'rival' and tableRivalCard === null
  useEffect(() => {
    if (screen !== 'playing' || !run || !run.round || isResolving) return;
    const round = run.round;
    if (round.turnOwner !== 'rival' || round.tableRivalCard !== null) return;

    // If rival has no cards left (odd deck edge case), pass lead to player
    if (round.rivalHand.length === 0) {
      if (round.playerHand.length > 0) {
        setRun((prev) =>
          prev && prev.round
            ? { ...prev, round: { ...prev.round, turnOwner: 'player', currentLeader: 'player' } }
            : prev,
        );
      }
      return;
    }

    const tid = window.setTimeout(() => {
      setRun((prev) => {
        if (!prev || !prev.round) return prev;
        const r = prev.round;
        if (r.turnOwner !== 'rival' || r.tableRivalCard !== null) return prev;

        const chosen = chooseRivalCard(r, prev.jokers);
        if (!chosen) return prev;

        soundEngine.playCardPlay();
        const nextRivalHand = r.rivalHand.filter((c) => c.id !== chosen.id);
        const nextRound: RoundState = {
          ...r,
          rivalHand: nextRivalHand,
          tableRivalCard: chosen,
          turnOwner: 'player',
        };
        const updatedRun = { ...prev, round: nextRound };

        // If player already played first, resolve trick
        if (nextRound.tablePlayerCard !== null) {
          const resolveTid = window.setTimeout(() => {
            resolveTableTrick(updatedRun, nextRound);
          }, 320);
          activeTimersRef.current.push(resolveTid);
        }

        return updatedRun;
      });
    }, 480);

    return () => window.clearTimeout(tid);
  }, [screen, run, isResolving, resolveTableTrick]);

  // Player plays a card from hand
  const handlePlayCard = (card: PlayingCardData) => {
    if (!run || !run.round || isResolving) return;
    const round = run.round;

    // Targeting mode for Conjuros
    if (targetingConsUid) {
      const cons = run.consumables.find((c) => c.uid === targetingConsUid);
      if (!cons) return;
      const maxTargets = CONSUMABLE_CATALOG[cons.id].targetCount;
      soundEngine.playButtonClick();
      setSelectedHandIds((prev) =>
        prev.includes(card.id)
          ? prev.filter((id) => id !== card.id)
          : prev.length < maxTargets
            ? [...prev, card.id]
            : [...prev.slice(1), card.id],
      );
      return;
    }

    if (round.turnOwner !== 'player' || round.tablePlayerCard !== null) return;

    // Check legal Arrastre rules
    const { legalIds } = getLegalCards(
      round.playerHand,
      round.tableRivalCard,
      round,
      run.jokers,
    );
    if (!legalIds.has(card.id)) return;

    soundEngine.playCardPlay();
    const nextHand = round.playerHand.filter((c) => c.id !== card.id);
    const nextRound: RoundState = {
      ...round,
      playerHand: nextHand,
      tablePlayerCard: card,
      turnOwner: 'rival',
    };
    const updatedRun: RunState = { ...run, round: nextRound };
    setRun(updatedRun);

    // If rival had already led, or rival has 0 cards, resolve now
    if (nextRound.tableRivalCard !== null || nextRound.rivalHand.length === 0) {
      const tid = window.setTimeout(() => {
        resolveTableTrick(updatedRun, nextRound);
      }, 280);
      activeTimersRef.current.push(tid);
    }
  };

  // Special Brisca Action: Cambiar 7 por Muestra
  const handleSwapSeven = () => {
    if (!run || !run.round || isResolving) return;
    const r = run.round;
    if (!canSwapSevenWithMuestra(r, run.jokers) || !r.muestra || !r.trumpSuit) return;

    const seven = r.playerHand.find(
      (c) => c.suit === r.trumpSuit && c.rank === 7 && !isCardDebilitated(c, r.bossId),
    );
    if (!seven) return;

    soundEngine.playCambioSiete();
    const oldMuestra = r.muestra;
    const nextHand = r.playerHand.map((c) => (c.id === seven.id ? oldMuestra : c));

    // Trigger El Siete de la Muestra (+6 Mult permanent)
    const nextJokers = run.jokers.map((j, idx) =>
      j.id === 'siete_muestra' && !isJokerDebilitated(idx, r.bossId)
        ? { ...j, bonusMult: j.bonusMult + 6 }
        : j,
    );

    setTableBanner(
      `¡Cambio del Siete! Recibes ${RANK_NAMES[oldMuestra.rank]} de ${SUIT_NAMES[oldMuestra.suit]}.`,
    );
    setRun({
      ...run,
      jokers: nextJokers,
      round: {
        ...r,
        playerHand: nextHand,
        muestra: seven,
      },
    });
  };

  // Special Brisca Action: Cantar las 40 / 20
  const handleCantar = (suit: Suit, isCuarenta: boolean, basePoints: number, doblones: number) => {
    if (!run || !run.round || isResolving) return;
    const r = run.round;
    const scaledPoints = getCantoScaledPoints(basePoints, run);

    soundEngine.playCantoFanfare(isCuarenta);
    const newScore = r.currentScore + scaledPoints;

    let nextJokers = run.jokers.map((j, idx) =>
      j.id === 'el_cantaor' && !isJokerDebilitated(idx, r.bossId)
        ? { ...j, bonusMult: j.bonusMult + (isCuarenta ? 10 : 5) }
        : j,
    );
    if (
      !r.blindClearedNotified &&
      newScore >= r.targetScore &&
      hasActiveJoker(nextJokers, 'croupier_corrupto', r.bossId)
    ) {
      const mazoLeft = getCardsRemainingInMazo(r);
      const addMult = mazoLeft * 3;
      if (addMult > 0) {
        nextJokers = nextJokers.map((j, idx) =>
          j.id === 'croupier_corrupto' && !isJokerDebilitated(idx, r.bossId)
            ? { ...j, bonusMult: j.bonusMult + addMult }
            : j,
        );
      }
    }

    setTableBanner(
      `¡Cantas las ${isCuarenta ? '40' : '20'} en ${SUIT_NAMES[suit]}! +${scaledPoints} pts y +${doblones} Doblones`,
    );
    setRun({
      ...run,
      doblones: run.doblones + doblones,
      jokers: nextJokers,
      totalPointsEarned: run.totalPointsEarned + scaledPoints,
      round: {
        ...r,
        currentScore: newScore,
        cantosUsedSuits: [...r.cantosUsedSuits, suit],
        blindClearedNotified: r.blindClearedNotified || newScore >= r.targetScore,
      },
    });
  };

  // Reordering Parroquianos
  const handleMoveJoker = (from: number, to: number) => {
    if (!run || to < 0 || to >= run.jokers.length) return;
    soundEngine.playButtonClick();
    const copy = [...run.jokers];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    setRun({ ...run, jokers: copy });
  };

  // Using Consumables in Hand / Round
  const handleTriggerConsumable = (uid: string) => {
    if (!run || isResolving) return;
    const cons = run.consumables.find((c) => c.uid === uid);
    if (!cons) return;
    const def = CONSUMABLE_CATALOG[cons.id];

    if (def.targetCount === 0) {
      const res = applyConsumable(run, uid, []);
      if (res.ok) {
        if (def.category === 'pacto') {
          soundEngine.playPactTrigger();
        } else {
          soundEngine.playCantoFanfare(false);
        }
        setTableBanner(res.message);
        setShopStatus(res.message);
        setRun(res.updatedRun);
      } else {
        setTableBanner(res.message);
        setShopStatus(res.message);
      }
      return;
    }

    if (targetingConsUid === uid) {
      setTargetingConsUid(null);
      setSelectedHandIds([]);
    } else {
      soundEngine.playButtonClick();
      setTargetingConsUid(uid);
      setSelectedHandIds([]);
    }
  };

  const handleConfirmTargetedConsumable = () => {
    if (!run || !targetingConsUid) return;
    const cons = run.consumables.find((c) => c.uid === targetingConsUid);
    const isPact = cons ? CONSUMABLE_CATALOG[cons.id].category === 'pacto' : false;
    const res = applyConsumable(run, targetingConsUid, selectedHandIds);
    if (res.ok) {
      if (isPact) {
        soundEngine.playPactTrigger();
      } else {
        soundEngine.playCantoFanfare(false);
      }
      setTableBanner(res.message);
      setRun(res.updatedRun);
      setTargetingConsUid(null);
      setSelectedHandIds([]);
    } else {
      setTableBanner(res.message);
    }
  };

  // Shop Handlers
  const handleBuyShopItem = (uid: string) => {
    if (!run || !run.shop) return;
    const item = run.shop.items.find((i) => i.uid === uid);
    if (!item || item.sold || !canSpendDoblones(run, item.cost)) return;

    if (item.kind === 'joker') {
      if (run.jokers.length >= run.maxJokers) return;
      const jId = item.itemId as JokerId;
      soundEngine.playCoinClink(1);
      setRun({
        ...run,
        doblones: run.doblones - item.cost,
        jokers: [
          ...run.jokers,
          {
            uid: makeUid('joker'),
            id: jId,
            bonusMult: 0,
            xMultBonus: 0,
            sellValue: Math.max(1, Math.floor(JOKER_CATALOG[jId].cost / 2)),
          },
        ],
        shop: {
          ...run.shop,
          items: run.shop.items.map((i) => (i.uid === uid ? { ...i, sold: true } : i)),
        },
      });
      setShopStatus(`Reclutado: ${JOKER_CATALOG[jId].name}`);
    } else {
      if (run.consumables.length >= run.maxConsumables) return;
      const cId = item.itemId as ConsumableId;
      soundEngine.playCoinClink(1);
      setRun({
        ...run,
        doblones: run.doblones - item.cost,
        consumables: [
          ...run.consumables,
          {
            uid: makeUid('cons'),
            id: cId,
            sellValue: Math.max(1, Math.floor(CONSUMABLE_CATALOG[cId].cost / 2)),
          },
        ],
        shop: {
          ...run.shop,
          items: run.shop.items.map((i) => (i.uid === uid ? { ...i, sold: true } : i)),
        },
      });
      setShopStatus(`Adquirido: ${CONSUMABLE_CATALOG[cId].name}`);
    }
  };

  const handleBuyVoucher = () => {
    if (!run || !run.shop || !run.shop.voucherId || run.shop.voucherBought) return;
    const vId = run.shop.voucherId;
    const vDef = VOUCHER_CATALOG[vId];
    if (!canSpendDoblones(run, vDef.cost)) return;

    soundEngine.playCantoFanfare(true);
    let nextRun: RunState = {
      ...run,
      doblones: run.doblones - vDef.cost,
      vouchersOwned: [...run.vouchersOwned, vId],
      shop: { ...run.shop, voucherBought: true },
    };
    if (vId === 'hueco_parroquiano') nextRun.maxJokers += 1;
    if (vId === 'mano_ancha') nextRun.handSize = Math.min(5, nextRun.handSize + 1);
    if (vId === 'bolsillo_extra') nextRun.maxConsumables += 1;
    if (vId === 'reroll_barato') {
      nextRun.rerollDiscount += 2;
      if (nextRun.shop) {
        nextRun.shop.rerollCost = Math.max(1, nextRun.shop.rerollCost - 2);
      }
    }
    if (vId === 'licencia_leyenda' && nextRun.shop) {
      nextRun.shop = {
        ...nextRun.shop,
        items: nextRun.shop.items.map((it) =>
          it.sold || it.cost === 0
            ? it
            : { ...it, cost: Math.max(1, Math.floor(it.cost * 0.8)) },
        ),
        packs: nextRun.shop.packs.map((pk) =>
          pk.opened ? pk : { ...pk, cost: Math.max(1, Math.floor(pk.cost * 0.8)) },
        ),
      };
    }
    setShopStatus(`Vale canjeado: ${vDef.name}`);
    setRun(nextRun);
  };

  const handleOpenPack = (pack: ShopPack) => {
    if (!run || !run.shop || pack.opened || !canSpendDoblones(run, pack.cost)) return;
    soundEngine.playPackOpen();
    const choices = generatePackChoices(pack.type, run);
    setRun({
      ...run,
      doblones: run.doblones - pack.cost,
      shop: {
        ...run.shop,
        packs: run.shop.packs.map((p) => (p.uid === pack.uid ? { ...p, opened: true } : p)),
      },
    });
    setActivePack({ packUid: pack.uid, packType: pack.type, ...choices });
  };

  const handleRerollShop = () => {
    if (!run || !run.shop || !canSpendDoblones(run, run.shop.rerollCost)) return;
    soundEngine.playButtonClick();
    const cost = run.shop.rerollCost;
    const nextShop = generateShopState({ ...run, activeTags: [] });
    nextShop.voucherId = run.shop.voucherId;
    nextShop.voucherBought = run.shop.voucherBought;
    nextShop.packs = run.shop.packs;
    nextShop.rerollCost = Math.max(1, 4 - run.rerollDiscount);

    setRun({
      ...run,
      doblones: run.doblones - cost,
      shop: nextShop,
    });
  };

  const handleContinueFromShop = () => {
    if (!run) return;
    soundEngine.playButtonClick();
    let nextBlindIndex = run.currentBlindIndex;
    let nextAnte = run.ante;
    let nextSmallSkipTag = run.smallSkipTag;

    if (run.currentBlindIndex < 2) {
      nextBlindIndex = (run.currentBlindIndex + 1) as 0 | 1 | 2;
    } else {
      nextAnte += 1;
      nextBlindIndex = 0;
      nextSmallSkipTag = pickRandom([
        'tienda_gratis',
        'parroquiano_raro',
        'doblones_jefe',
        'mejora_baza_gratis',
      ]);
    }

    setRun({
      ...run,
      ante: nextAnte,
      currentBlindIndex: nextBlindIndex,
      smallSkipTag: nextSmallSkipTag,
      shop: null,
    });
    setPayoutInfo(null);
    setShopStatus(null);
    setScreen('blind_select');
  };

  // Render Deck Select Screen
  if (screen === 'deck_select' || !run) {
    return (
      <>
        <DeckSelectScreen
          records={records}
          hasSavedRun={Boolean(run && (run.round || run.shop || run.ante > 1 || run.currentBlindIndex > 0))}
          darkMode={darkMode}
          muted={muted}
          canInstallPwa={canShowInstallBtn}
          onToggleTheme={() => setDarkMode((d) => !d)}
          onToggleMute={() => setMuted(soundEngine.toggleMute())}
          onInstallPwa={handleInstallPwa}
          onOpenGuide={() => {
            soundEngine.playButtonClick();
            setShowGuideModal(true);
          }}
          onResumeRun={handleResumeRun}
          onStartNewRun={handleStartNewRun}
        />
        {showGuideModal && <HowToPlayModal onClose={() => setShowGuideModal(false)} />}
        {showIOSModal && <IOSInstallModal onClose={() => setShowIOSModal(false)} />}
        <KofiToast />
      </>
    );
  }

  const round = run.round;
  const { legalIds, reasons } = round
    ? getLegalCards(round.playerHand, round.tableRivalCard, round, run.jokers)
    : { legalIds: new Set<string>(), reasons: {} as Record<string, string> };
  const arrastreNow = round ? isArrastreActive(round) : false;
  const canSwapSeven = round ? canSwapSevenWithMuestra(round, run.jokers) : false;
  const cantos = round ? getAvailableCantos(round, run.jokers) : [];
  const remainingMazo = round ? getCardsRemainingInMazo(round) : 0;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#fafafa] dark:bg-[#0f0f0f] text-neutral-900 dark:text-white">
      {/* Desktop Left Sidebar */}
      <DesktopSidebar
        run={run}
        liveChips={liveChips}
        liveMult={liveMult}
        liveBazaLabel={liveBazaLabel}
        darkMode={darkMode}
        crtEnabled={crtEnabled}
        muted={muted}
        canInstallPwa={canShowInstallBtn}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onToggleCrt={() => setCrtEnabled((c) => !c)}
        onToggleMute={() => setMuted(soundEngine.toggleMute())}
        onInstallPwa={handleInstallPwa}
        onOpenDeck={() => setModalView('deck')}
        onOpenBazas={() => setModalView('bazas')}
        onReturnToMenu={() => setScreen('deck_select')}
        mobileTab={mobileTab}
        onChangeMobileTab={setMobileTab}
      />

      {/* Mobile Top Header & Fixed Bottom Nav */}
      <MobileHeaderAndTabs
        run={run}
        liveChips={liveChips}
        liveMult={liveMult}
        liveBazaLabel={liveBazaLabel}
        darkMode={darkMode}
        crtEnabled={crtEnabled}
        muted={muted}
        canInstallPwa={canShowInstallBtn}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onToggleCrt={() => setCrtEnabled((c) => !c)}
        onToggleMute={() => setMuted(soundEngine.toggleMute())}
        onInstallPwa={handleInstallPwa}
        onOpenDeck={() => setModalView('deck')}
        onOpenBazas={() => setModalView('bazas')}
        onReturnToMenu={() => setScreen('deck_select')}
        mobileTab={mobileTab}
        onChangeMobileTab={setMobileTab}
      />

      {/* Main Playmat Workspace */}
      <main
        className={`relative flex-1 min-w-0 pb-20 lg:pb-6 overflow-x-clip ${
          darkMode ? 'table-felt-dark' : 'table-felt-light'
        } ${shakeMode === 'lg' ? 'animate-shake-lg' : shakeMode === 'sm' ? 'animate-shake-sm' : ''}`}
      >
        {/* Optional Subtle CRT Filter */}
        {crtEnabled && (
          <div className="pointer-events-none fixed inset-0 z-40 crt-overlay opacity-75" />
        )}

        {/* Particles for high-scoring bazas */}
        {particles.length > 0 && (
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
            {particles.map((pt) => (
              <span
                key={pt.id}
                style={
                  {
                    '--tx': pt.tx,
                    '--ty': pt.ty,
                    '--rot': pt.rot,
                    width: `${pt.size}px`,
                    height: `${pt.size}px`,
                    backgroundColor: pt.color,
                  } as React.CSSProperties
                }
                className="absolute rounded-sm shadow-md animate-gold-particle"
              />
            ))}
          </div>
        )}

        {/* Mobile Secondary Tabs (Parroquianos & Bazas/Ajustes) */}
        {mobileTab === 'parroquianos' && (
          <div className="lg:hidden p-4 space-y-5">
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold">
                  Parroquianos ({run.jokers.length}/{run.maxJokers})
                </h2>
                <span className="text-xs sm:text-sm text-neutral-500">Reordenables</span>
              </div>
              {run.jokers.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  Aún no tienes Parroquianos. Visita La Taberna tras superar una Ciega.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {run.jokers.map((j, idx) => (
                    <JokerSlot
                      key={j.uid}
                      joker={j}
                      index={idx}
                      total={run.jokers.length}
                      debilitated={isJokerDebilitated(idx, round?.bossId ?? null)}
                      canReorder
                      canSell={screen === 'shop'}
                      onMoveLeft={() => handleMoveJoker(idx, idx - 1)}
                      onMoveRight={() => handleMoveJoker(idx, idx + 1)}
                      onInspectMobile={() => setMobileInspectJoker(j)}
                      onSell={() => {
                        soundEngine.playCoinClink(1);
                        setRun({
                          ...run,
                          doblones: run.doblones + j.sellValue,
                          jokers: run.jokers.filter((x) => x.uid !== j.uid),
                        });
                      }}
                    />
                  ))}
                </div>
              )}
              {mobileInspectJoker && (
                <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 p-3.5 text-sm">
                  <div className="flex items-center justify-between font-bold">
                    <span>{JOKER_CATALOG[mobileInspectJoker.id].name}</span>
                    <button
                      type="button"
                      onClick={() => setMobileInspectJoker(null)}
                      className="text-neutral-500 min-h-[36px] px-2"
                    >
                      Cerrar
                    </button>
                  </div>
                  <p className="mt-1 text-neutral-600 dark:text-neutral-300">
                    {JOKER_CATALOG[mobileInspectJoker.id].description}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
              <DeckViewerPanel run={run} />
            </div>
          </div>
        )}

        {mobileTab === 'bazas' && (
          <div className="lg:hidden p-4 space-y-5">
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
              <BazaTypesPanel run={run} />
            </div>

            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
              <h3 className="text-base font-extrabold">Opciones y Guía</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowGuideModal(true)}
                  className="col-span-2 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-bold"
                >
                  Cómo jugar y mecánicas
                </button>
                <button
                  type="button"
                  onClick={() => setCrtEnabled((c) => !c)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-sm font-semibold"
                >
                  <Monitor className="w-4 h-4" />
                  CRT: {crtEnabled ? 'Sí' : 'No'}
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('deck_select')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-sm font-semibold"
                >
                  <RotateCcw className="w-4 h-4" />
                  Barajas
                </button>
              </div>
              <a
                href={KOFI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-neutral-900 dark:bg-white text-sm font-bold text-white dark:text-neutral-950"
              >
                <KofiCupSvg className="w-4 h-4" />
                Donación en Ko-fi
              </a>
            </div>
          </div>
        )}

        {/* Primary View (Desktop always, Mobile when on 'mesa') */}
        <div className={mobileTab === 'mesa' ? 'block' : 'hidden lg:block'}>
          {/* Desktop / Tablet Top Rack: Parroquianos & Consumables */}
          {(screen === 'playing' || screen === 'shop' || screen === 'blind_select') && (
            <div className="border-b border-neutral-200/80 dark:border-neutral-800/80 bg-white/75 dark:bg-neutral-900/75 backdrop-blur-sm px-3 sm:px-6 py-3">
              <div className="mx-auto max-w-5xl flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                {/* Parroquianos Rack */}
                <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pb-1">
                  <div className="hidden sm:flex flex-col justify-center pr-2 border-r border-neutral-200 dark:border-neutral-800 shrink-0">
                    <span className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400">
                      Parroquianos
                    </span>
                    <span className="font-mono-tabular text-sm font-extrabold">
                      {run.jokers.length}/{run.maxJokers}
                    </span>
                  </div>

                  {run.jokers.map((j, idx) => (
                    <JokerSlot
                      key={j.uid}
                      joker={j}
                      index={idx}
                      total={run.jokers.length}
                      debilitated={isJokerDebilitated(idx, round?.bossId ?? null)}
                      highlighted={highlightedId === j.uid}
                      popText={popMap[j.uid] || null}
                      canReorder={!isResolving}
                      canSell={screen === 'shop'}
                      onMoveLeft={() => handleMoveJoker(idx, idx - 1)}
                      onMoveRight={() => handleMoveJoker(idx, idx + 1)}
                      onDragStart={(from) => {
                        dragJokerIndexRef.current = from;
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(to) => {
                        if (dragJokerIndexRef.current !== null) {
                          handleMoveJoker(dragJokerIndexRef.current, to);
                          dragJokerIndexRef.current = null;
                        }
                      }}
                      onSell={() => {
                        soundEngine.playCoinClink(1);
                        setRun({
                          ...run,
                          doblones: run.doblones + j.sellValue,
                          jokers: run.jokers.filter((x) => x.uid !== j.uid),
                        });
                      }}
                    />
                  ))}

                  {Array.from({ length: Math.max(0, run.maxJokers - run.jokers.length) }).map(
                    (_, i) => (
                      <div
                        key={`empty-j-${i}`}
                        className="hidden sm:flex w-[92px] h-[106px] shrink-0 items-center justify-center rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 text-[11px] text-neutral-400 dark:text-neutral-600"
                      >
                        Libre
                      </div>
                    ),
                  )}
                </div>

                {/* Consumables Rack */}
                <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pb-1 shrink-0">
                  <div className="hidden sm:flex flex-col justify-center pr-2 border-r border-neutral-200 dark:border-neutral-800 shrink-0">
                    <span className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400">
                      Consumibles
                    </span>
                    <span className="font-mono-tabular text-sm font-extrabold">
                      {run.consumables.length}/{run.maxConsumables}
                    </span>
                  </div>

                  {run.consumables.length === 0 ? (
                    <span className="text-xs text-neutral-400 dark:text-neutral-600 px-2">
                      Sin consumibles
                    </span>
                  ) : (
                    run.consumables.map((c) => {
                      const def = CONSUMABLE_CATALOG[c.id];
                      const isTargetingThis = targetingConsUid === c.uid;
                      const usableNow =
                        screen === 'playing'
                          ? !isResolving
                          : def.targetCount === 0;
                      return (
                        <div
                          key={c.uid}
                          className={`flex items-center gap-2 rounded-xl border p-2 bg-white dark:bg-neutral-900 shrink-0 ${
                            isTargetingThis
                              ? 'border-blue-500 ring-2 ring-blue-500/30'
                              : 'border-neutral-200 dark:border-neutral-800'
                          }`}
                        >
                          <ConsumableArtworkSvg id={c.id} className="w-8 h-8 shrink-0" />
                          <div className="min-w-0 max-w-[115px]">
                            <div className="text-[11px] font-bold truncate">{def.name}</div>
                            <div className="flex items-center gap-1 mt-1">
                              {usableNow && (
                                <button
                                  type="button"
                                  onClick={() => handleTriggerConsumable(c.uid)}
                                  className="rounded bg-neutral-900 dark:bg-white px-2 py-0.5 text-[10px] font-bold text-white dark:text-neutral-950"
                                >
                                  {isTargetingThis ? 'Cancelar' : 'Usar'}
                                </button>
                              )}
                              {screen === 'shop' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundEngine.playCoinClink(1);
                                    setRun({
                                      ...run,
                                      doblones: run.doblones + c.sellValue,
                                      consumables: run.consumables.filter((x) => x.uid !== c.uid),
                                    });
                                  }}
                                  aria-label={`Vender ${def.name}`}
                                  className="rounded border border-neutral-300 dark:border-neutral-700 px-1.5 py-0.5 text-[10px] font-mono-tabular"
                                >
                                  +{c.sellValue}D
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Screen Router */}
          {screen === 'blind_select' && (
            <BlindSelector
              run={run}
              onStartBlind={handleStartBlind}
              onSkipSmallBlind={handleSkipSmallBlind}
            />
          )}

          {screen === 'shop' && (
            <ShopView
              run={run}
              payoutInfo={payoutInfo}
              statusMessage={shopStatus}
              activePack={activePack}
              onBuyShopItem={handleBuyShopItem}
              onBuyVoucher={handleBuyVoucher}
              onOpenPack={handleOpenPack}
              onPickPackJoker={(jid) => {
                if (run.jokers.length >= run.maxJokers) return;
                soundEngine.playCoinClink(1);
                setRun({
                  ...run,
                  jokers: [
                    ...run.jokers,
                    {
                      uid: makeUid('joker'),
                      id: jid,
                      bonusMult: 0,
                      xMultBonus: 0,
                      sellValue: Math.max(1, Math.floor(JOKER_CATALOG[jid].cost / 2)),
                    },
                  ],
                });
                setShopStatus(`Reclutado del sobre: ${JOKER_CATALOG[jid].name}`);
                setActivePack(null);
              }}
              onPickPackCard={(card) => {
                soundEngine.playCardDeal(0);
                setRun({
                  ...run,
                  playerDeck: [...run.playerDeck, card],
                });
                setShopStatus(
                  `Carta añadida: ${RANK_NAMES[card.rank]} de ${SUIT_NAMES[card.suit]}`,
                );
                setActivePack(null);
              }}
              onPickPackConsumable={(cid, targetIds) => {
                const tempCons = { uid: makeUid('pack_cons'), id: cid, sellValue: 1 };
                const tempRun = { ...run, consumables: [...run.consumables, tempCons] };
                const res = applyConsumable(tempRun, tempCons.uid, targetIds);
                if (res.ok) {
                  soundEngine.playCantoFanfare(false);
                  setRun(res.updatedRun);
                  setShopStatus(res.message);
                }
                setActivePack(null);
              }}
              onStorePackConsumable={(cid) => {
                if (run.consumables.length >= run.maxConsumables) return;
                soundEngine.playButtonClick();
                setRun({
                  ...run,
                  consumables: [
                    ...run.consumables,
                    {
                      uid: makeUid('cons'),
                      id: cid,
                      sellValue: Math.max(1, Math.floor(CONSUMABLE_CATALOG[cid].cost / 2)),
                    },
                  ],
                });
                setShopStatus(`Guardado: ${CONSUMABLE_CATALOG[cid].name}`);
                setActivePack(null);
              }}
              onClosePack={() => setActivePack(null)}
              onReroll={handleRerollShop}
              onUseConsumableInShop={handleTriggerConsumable}
              onSellConsumable={(uid) => {
                const c = run.consumables.find((x) => x.uid === uid);
                if (!c) return;
                soundEngine.playCoinClink(1);
                setRun({
                  ...run,
                  doblones: run.doblones + c.sellValue,
                  consumables: run.consumables.filter((x) => x.uid !== uid),
                });
              }}
              onContinueNextBlind={handleContinueFromShop}
            />
          )}

          {screen === 'victory' && (
            <RunEndScreen
              victory
              run={run}
              records={records}
              onContinueEndless={() => {
                soundEngine.playButtonClick();
                const nextShop = generateShopState(run);
                setRun({
                  ...run,
                  endlessMode: true,
                  ante: 9,
                  currentBlindIndex: 0,
                  shop: nextShop,
                });
                setScreen('blind_select');
              }}
              onNewRun={() => setScreen('deck_select')}
            />
          )}

          {screen === 'game_over' && (
            <RunEndScreen
              victory={false}
              run={run}
              records={records}
              onNewRun={() => setScreen('deck_select')}
            />
          )}

          {/* Active Brisca Card Table */}
          {screen === 'playing' && round && (
            <section className="mx-auto max-w-5xl px-3 sm:px-6 py-3.5 sm:py-4 flex flex-col justify-between min-h-[calc(100dvh-176px)] lg:min-h-[calc(100vh-145px)] gap-4">
              {/* Top Mesa Status & Blind Cleared Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {arrastreNow ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 px-3 py-1 font-bold text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="w-4 h-4" />
                      Fase de Arrastre (x1.5 Mult)
                    </span>
                  ) : (
                    <span className="font-semibold text-neutral-600 dark:text-neutral-300">
                      Mazo: <strong className="font-mono-tabular">{remainingMazo}</strong> cartas
                    </span>
                  )}

                  {round.trumpSuit ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-700 dark:text-neutral-200">
                      <span aria-hidden="true">·</span>
                      Triunfo:
                      <SuitGlyph suit={round.trumpSuit} className="w-5 h-5 inline" />
                      <strong>{SUIT_NAMES[round.trumpSuit]}</strong>
                      {hasActiveJoker(run.jokers, 'doble_triunfo', round.bossId) &&
                        round.trumpSuit !== 'oros' && <span>+ Oros</span>}
                    </span>
                  ) : (
                    <span className="font-semibold text-neutral-500">· Sin Triunfo</span>
                  )}

                  {(round.winStreak || 0) >= 2 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 border border-orange-500/40 px-2.5 py-0.5 text-xs font-extrabold text-orange-700 dark:text-orange-300 animate-stat-pop">
                      <Flame className="w-3.5 h-3.5 text-orange-500" />
                      Racha x{round.winStreak}
                    </span>
                  )}
                </div>

                {round.currentScore >= round.targetScore && (
                  <button
                    type="button"
                    disabled={isResolving}
                    onClick={() => finishBlindAndCashOut(run, round)}
                    className="w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    <Store className="w-4 h-4" />
                    ¡Ciega Superada! Ir a La Taberna
                  </button>
                )}
              </div>

              {/* Rival Hand + Center Battle Arena + Mazo/Muestra */}
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 sm:gap-6 items-center my-auto">
                {/* Center Arena */}
                <div className="flex flex-col items-center justify-center gap-4">
                  {/* Rival mini backs */}
                  <div className="flex items-center justify-center gap-2">
                    {round.rivalHand.map((rc) => (
                      <div key={rc.id} className="w-11 h-[62px] sm:w-12 sm:h-[68px] opacity-95">
                        <CardBackArt />
                      </div>
                    ))}
                    {round.rivalHand.length === 0 && (
                      <span className="text-xs sm:text-sm text-neutral-400">Rival sin cartas</span>
                    )}
                  </div>

                  {/* Trick Battle Zone */}
                  <div className="relative w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/85 dark:bg-neutral-900/85 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-around gap-3 sm:gap-5 min-h-[195px]">
                    {scoreBurst && (
                      <div
                        key={scoreBurst.id}
                        className="pointer-events-none absolute left-1/2 top-4 z-30 flex flex-col items-center animate-score-burst"
                      >
                        <span className="rounded-xl bg-neutral-900 dark:bg-white px-3.5 py-1.5 font-mono-tabular text-lg sm:text-xl font-black text-amber-400 dark:text-amber-600 shadow-2xl border border-amber-400/50 whitespace-nowrap">
                          +{scoreBurst.points.toLocaleString('es-ES')}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-neutral-600 dark:text-neutral-300">
                        Rival {round.currentLeader === 'rival' ? '(Sale)' : ''}
                      </span>
                      {round.tableRivalCard ? (
                        <PlayingCard
                          key={`rival-${round.tableRivalCard.id}`}
                          card={round.tableRivalCard}
                          faceDown={round.bossId === 'el_farolero' && !revealRivalCard}
                          highlighted={highlightedId === round.tableRivalCard.id}
                          popText={popMap[round.tableRivalCard.id] || null}
                          animType="rival-slam"
                          isTrump={isCardTrump(
                            round.tableRivalCard,
                            round.trumpSuit,
                            run.jokers,
                            round.bossId,
                          )}
                          debilitated={isCardDebilitated(round.tableRivalCard, round.bossId)}
                          size="md"
                        />
                      ) : (
                        <div className="w-[96px] h-[134px] sm:w-[110px] sm:h-[154px] rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-xs sm:text-sm font-medium text-neutral-400 text-center px-2">
                          {round.turnOwner === 'rival' ? 'Pensando…' : 'Esperando'}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <span className="text-sm font-extrabold text-neutral-400">VS</span>
                      {tableBanner && (
                        <span className="mt-2 max-w-[135px] text-xs font-semibold text-neutral-700 dark:text-neutral-300 leading-snug">
                          {tableBanner}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-neutral-600 dark:text-neutral-300">
                        Tú {round.currentLeader === 'player' ? '(Sales)' : ''}
                      </span>
                      {round.tablePlayerCard ? (
                        <PlayingCard
                          key={`player-${round.tablePlayerCard.id}`}
                          card={round.tablePlayerCard}
                          highlighted={highlightedId === round.tablePlayerCard.id}
                          popText={popMap[round.tablePlayerCard.id] || null}
                          animType="slam"
                          isTrump={isCardTrump(
                            round.tablePlayerCard,
                            round.trumpSuit,
                            run.jokers,
                            round.bossId,
                          )}
                          debilitated={isCardDebilitated(round.tablePlayerCard, round.bossId)}
                          size="md"
                        />
                      ) : (
                        <div className="w-[96px] h-[134px] sm:w-[110px] sm:h-[154px] rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-xs sm:text-sm font-medium text-neutral-400 text-center px-2">
                          {round.turnOwner === 'player' ? 'Tu turno' : 'Espera'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Draw Pile & Muestra */}
                <div className="flex md:flex-col items-center justify-center gap-6 md:gap-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/85 dark:bg-neutral-900/85 p-3.5 sm:p-4">
                  <div className="text-center">
                    <div className="text-xs sm:text-sm font-bold text-neutral-600 dark:text-neutral-300 mb-1.5">
                      La Muestra
                    </div>
                    {round.muestra && !round.muestraTaken ? (
                      <PlayingCard
                        card={round.muestra}
                        size="sm"
                        isTrump={isCardTrump(
                          round.muestra,
                          round.trumpSuit,
                          run.jokers,
                          round.bossId,
                        )}
                        debilitated={isCardDebilitated(round.muestra, round.bossId)}
                      />
                    ) : (
                      <div className="w-[78px] h-[109px] sm:w-[84px] sm:h-[118px] rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-xs text-neutral-400 text-center px-1">
                        Mazo vacío
                      </div>
                    )}
                  </div>

                  <div className="text-center">
                    <div className="text-xs sm:text-sm font-bold text-neutral-600 dark:text-neutral-300 mb-1.5">
                      Mazo ({round.drawPile.length})
                    </div>
                    {round.drawPile.length > 0 ? (
                      <div className="w-[78px] h-[109px] sm:w-[84px] sm:h-[118px] relative">
                        <CardBackArt />
                        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/85 px-2 py-0.5 font-mono-tabular text-xs font-bold text-white">
                          {round.drawPile.length}
                        </span>
                      </div>
                    ) : (
                      <div className="w-[78px] h-[109px] sm:w-[84px] sm:h-[118px] rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-xs text-neutral-400">
                        0
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Contextual Action Bar (Cambio 7, Cantar 40/20, Targeting Conjuro) */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {targetingConsUid && (
                  <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-blue-500 bg-blue-50 dark:bg-blue-950/50 px-4 py-2.5">
                    <span className="text-xs sm:text-sm font-bold text-blue-900 dark:text-blue-200">
                      Selecciona hasta{' '}
                      {
                        CONSUMABLE_CATALOG[
                          run.consumables.find((c) => c.uid === targetingConsUid)!.id
                        ].targetCount
                      }{' '}
                      carta(s) ({selectedHandIds.length} elegida(s))
                    </span>
                    <button
                      type="button"
                      disabled={selectedHandIds.length === 0}
                      onClick={handleConfirmTargetedConsumable}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white disabled:opacity-40"
                    >
                      <Check className="w-4 h-4" />
                      Aplicar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetingConsUid(null);
                        setSelectedHandIds([]);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-blue-400 px-3 py-1.5 text-xs sm:text-sm font-semibold text-blue-800 dark:text-blue-200"
                    >
                      <X className="w-4 h-4" />
                      Cancelar
                    </button>
                  </div>
                )}

                {canSwapSeven && !targetingConsUid && (
                  <button
                    type="button"
                    onClick={handleSwapSeven}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-amber-500 bg-amber-500/15 px-4 py-2.5 text-sm font-extrabold text-amber-800 dark:text-amber-300 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    Cambiar 7 por Muestra
                  </button>
                )}

                {!targetingConsUid &&
                  cantos.map((canto) => {
                    const pts = getCantoScaledPoints(canto.points, run);
                    return (
                      <button
                        key={canto.suit}
                        type="button"
                        onClick={() =>
                          handleCantar(
                            canto.suit,
                            canto.isCuarenta,
                            canto.points,
                            canto.doblones,
                          )
                        }
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-neutral-900 dark:bg-white px-4 py-2.5 text-sm font-extrabold text-white dark:text-neutral-950 hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <Music className="w-4 h-4 text-amber-400 dark:text-amber-600" />
                        Cantar las {canto.isCuarenta ? '40' : '20'} ({SUIT_NAMES[canto.suit]} · +
                        {pts} pts · +{canto.doblones}D)
                      </button>
                    );
                  })}
              </div>

              {/* Player Hand */}
              <div className="flex flex-col items-center gap-2.5 pb-2">
                <div className="text-sm font-bold text-neutral-600 dark:text-neutral-300">
                  {targetingConsUid
                    ? 'Toca las cartas de tu mano para aplicar el Conjuro'
                    : isResolving
                      ? 'Calculando puntuación…'
                      : round.turnOwner === 'player'
                        ? 'Tu mano · Elige una carta para jugar'
                        : 'Turno del rival…'}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
                  {round.playerHand.map((card, idx) => {
                    const isLegal = targetingConsUid ? true : legalIds.has(card.id);
                    const isTurn =
                      Boolean(targetingConsUid) ||
                      (!isResolving && round.turnOwner === 'player' && round.tablePlayerCard === null);
                    return (
                      <PlayingCard
                        key={card.id}
                        card={card}
                        size="lg"
                        animType="deal"
                        animDelayMs={idx * 55}
                        selected={selectedHandIds.includes(card.id)}
                        disabled={!isLegal || !isTurn}
                        disabledReason={!isLegal ? reasons[card.id] : undefined}
                        isTrump={isCardTrump(card, round.trumpSuit, run.jokers, round.bossId)}
                        debilitated={isCardDebilitated(card, round.bossId)}
                        onClick={() => handlePlayCard(card)}
                      />
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Modals */}
      {modalView === 'deck' && (
        <ModalShell onClose={() => setModalView(null)}>
          <DeckViewerPanel run={run} onClose={() => setModalView(null)} />
        </ModalShell>
      )}
      {modalView === 'bazas' && (
        <ModalShell onClose={() => setModalView(null)}>
          <BazaTypesPanel run={run} onClose={() => setModalView(null)} />
        </ModalShell>
      )}
      {showGuideModal && <HowToPlayModal onClose={() => setShowGuideModal(false)} />}
      {showIOSModal && <IOSInstallModal onClose={() => setShowIOSModal(false)} />}

      {/* Recurring Ko-fi Toast (2 min initial, 10 min interval) */}
      <KofiToast />
    </div>
  );
}
