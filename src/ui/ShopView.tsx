import React, { useState } from 'react';
import { ArrowRight, Coins, PackageOpen, RefreshCw, Sparkles, Tag } from 'lucide-react';
import {
  CONSUMABLE_CATALOG,
  JOKER_CATALOG,
  RANK_NAMES,
  SUIT_NAMES,
  VOUCHER_CATALOG,
} from '../data/catalog';
import { canSpendDoblones } from '../engine/gameEngine';
import {
  ConsumableArtworkSvg,
  JokerArtworkSvg,
  VoucherArtworkSvg,
} from '../svg/ItemArt';
import type {
  BoosterPackType,
  ConsumableId,
  JokerId,
  PlayingCardData,
  RunState,
  ShopPack,
} from '../types';
import { PlayingCard } from './PlayingCard';

export interface ActivePackModal {
  packUid: string;
  packType: BoosterPackType;
  jokers?: JokerId[];
  consumables?: ConsumableId[];
  cards?: PlayingCardData[];
}

interface ShopViewProps {
  run: RunState;
  payoutInfo: { baseReward: number; interest: number; tagBonus: number; total: number } | null;
  statusMessage: string | null;
  activePack: ActivePackModal | null;
  onBuyShopItem: (uid: string) => void;
  onBuyVoucher: () => void;
  onOpenPack: (pack: ShopPack) => void;
  onPickPackJoker: (jokerId: JokerId) => void;
  onPickPackCard: (card: PlayingCardData) => void;
  onPickPackConsumable: (consId: ConsumableId, targetCardIds: string[]) => void;
  onStorePackConsumable: (consId: ConsumableId) => void;
  onClosePack: () => void;
  onReroll: () => void;
  onUseConsumableInShop: (uid: string) => void;
  onSellConsumable: (uid: string) => void;
  onContinueNextBlind: () => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  run,
  payoutInfo,
  statusMessage,
  activePack,
  onBuyShopItem,
  onBuyVoucher,
  onOpenPack,
  onPickPackJoker,
  onPickPackCard,
  onPickPackConsumable,
  onStorePackConsumable,
  onClosePack,
  onReroll,
  onUseConsumableInShop,
  onSellConsumable,
  onContinueNextBlind,
}) => {
  const shop = run.shop;
  const [selectedPackCons, setSelectedPackCons] = useState<ConsumableId | null>(null);
  const [selectedSampleIds, setSelectedSampleIds] = useState<string[]>([]);
  const [sampleCards, setSampleCards] = useState<PlayingCardData[]>([]);

  if (!shop) return null;

  const voucher = shop.voucherId ? VOUCHER_CATALOG[shop.voucherId] : null;

  const handleStartTargetedPackCons = (consId: ConsumableId) => {
    const def = CONSUMABLE_CATALOG[consId];
    if (def.targetCount === 0) {
      onPickPackConsumable(consId, []);
      setSelectedPackCons(null);
      return;
    }
    // Deal 5 sample cards from playerDeck to apply the Conjuro immediately
    const shuffled = [...run.playerDeck].sort(() => Math.random() - 0.5).slice(0, 5);
    setSampleCards(shuffled);
    setSelectedSampleIds([]);
    setSelectedPackCons(consId);
  };

  return (
    <section className="mx-auto max-w-5xl py-4 px-3 sm:px-6 space-y-5">
      {/* Shop Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>La Taberna</span>
            {shop.freeFirstVisit && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  Etiqueta de Invitación activa (Artículos gratis)
                </span>
              </>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
            Tienda de Parroquianos y Mejoras
          </h2>
          {payoutInfo && (
            <p className="mt-1 text-xs font-mono-tabular text-amber-700 dark:text-amber-400">
              Botín cobrado: +{payoutInfo.baseReward} base · +{payoutInfo.interest} interés
              {payoutInfo.tagBonus > 0 ? ` · +${payoutInfo.tagBonus} etiqueta` : ''} = +
              {payoutInfo.total} Doblones
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canSpendDoblones(run, shop.rerollCost)}
            onClick={onReroll}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 px-3.5 py-2 text-xs font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-700 disabled:opacity-40 whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            Renovar ({shop.rerollCost}D)
          </button>
          <button
            type="button"
            onClick={onContinueNextBlind}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-neutral-900 dark:bg-white px-4 py-2 text-xs font-bold text-white dark:text-neutral-950 hover:opacity-90 whitespace-nowrap"
          >
            Siguiente Ciega
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
          {statusMessage}
        </div>
      )}

      {/* Loose Items & Voucher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            Artículos de la Barra
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shop.items.map((item) => {
              const isJoker = item.kind === 'joker';
              const jDef = isJoker ? JOKER_CATALOG[item.itemId as JokerId] : null;
              const cDef = !isJoker ? CONSUMABLE_CATALOG[item.itemId as ConsumableId] : null;
              const name = jDef?.name || cDef?.name || '';
              const desc = jDef?.description || cDef?.description || '';
              const sub = jDef ? jDef.rarity : cDef?.category.toUpperCase() || '';
              const slotFull = isJoker
                ? run.jokers.length >= run.maxJokers
                : run.consumables.length >= run.maxConsumables;
              const affordable = canSpendDoblones(run, item.cost);

              return (
                <div
                  key={item.uid}
                  className={`flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 ${
                    item.sold ? 'opacity-45' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {isJoker ? (
                      <JokerArtworkSvg id={item.itemId as JokerId} className="w-12 h-12 shrink-0" />
                    ) : (
                      <ConsumableArtworkSvg
                        id={item.itemId as ConsumableId}
                        className="w-12 h-12 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                        {sub}
                      </div>
                      <div className="text-sm font-extrabold text-neutral-900 dark:text-white leading-tight">
                        {name}
                      </div>
                      <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 leading-snug">
                        {desc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={item.sold || slotFull || !affordable}
                    onClick={() => onBuyShopItem(item.uid)}
                    className="mt-3 w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-neutral-900 dark:bg-white px-3 py-2 text-xs font-bold font-mono-tabular text-white dark:text-neutral-950 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Coins className="w-3.5 h-3.5 text-amber-500" />
                    {item.sold
                      ? 'Vendido'
                      : slotFull
                        ? 'Huecos llenos'
                        : `Comprar (${item.cost}D)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Voucher Slot */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                Vale de Apuesta
              </h3>
              <Tag className="w-4 h-4 text-amber-500" />
            </div>

            {voucher ? (
              <div className="flex items-start gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
                <VoucherArtworkSvg id={voucher.id} className="w-11 h-11 shrink-0" />
                <div>
                  <div className="text-sm font-extrabold text-neutral-900 dark:text-white">
                    {voucher.name}
                  </div>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 leading-snug">
                    {voucher.description}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Has adquirido todos los Vales disponibles en esta run.
              </p>
            )}
          </div>

          {voucher && (
            <button
              type="button"
              disabled={shop.voucherBought || !canSpendDoblones(run, voucher.cost)}
              onClick={onBuyVoucher}
              className="mt-3 w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold font-mono-tabular text-neutral-950 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Coins className="w-3.5 h-3.5" />
              {shop.voucherBought ? 'Canjeado' : `Canjear Vale (${voucher.cost}D)`}
            </button>
          )}
        </div>
      </div>

      {/* Booster Packs + Active Consumables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            Sobres de Cartas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shop.packs.map((pack) => (
              <div
                key={pack.uid}
                className={`flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 ${
                  pack.opened ? 'opacity-45' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950">
                    <PackageOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-neutral-900 dark:text-white">
                      {pack.name}
                    </div>
                    <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 leading-snug">
                      {pack.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={pack.opened || !canSpendDoblones(run, pack.cost)}
                  onClick={() => onOpenPack(pack)}
                  className="mt-3 w-full inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-neutral-900 dark:border-white bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-bold font-mono-tabular text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  {pack.opened ? 'Abierto' : `Abrir Sobre (${pack.cost}D)`}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Owned Consumables usable in shop (Reglas / Pactos) */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Tus Consumibles
            </h3>
            <span className="font-mono-tabular text-xs text-neutral-500">
              {run.consumables.length}/{run.maxConsumables}
            </span>
          </div>
          {run.consumables.length === 0 ? (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              No tienes Conjuros, Reglas o Pactos guardados.
            </p>
          ) : (
            <div className="space-y-2">
              {run.consumables.map((c) => {
                const def = CONSUMABLE_CATALOG[c.id];
                const usableHere = def.targetCount === 0;
                return (
                  <div
                    key={c.uid}
                    className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                        {def.name}
                      </div>
                      <div className="text-[11px] text-neutral-500 truncate">
                        {usableHere ? 'Listo para usar' : 'Úsalo en mesa sobre tu mano'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {usableHere && (
                        <button
                          type="button"
                          onClick={() => onUseConsumableInShop(c.uid)}
                          className="rounded-lg bg-neutral-900 dark:bg-white px-2.5 py-1.5 text-[11px] font-bold text-white dark:text-neutral-950"
                        >
                          Usar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSellConsumable(c.uid)}
                        className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-2 py-1.5 text-[11px] font-mono-tabular font-semibold text-neutral-700 dark:text-neutral-300"
                      >
                        +{c.sellValue}D
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Booster Pack Opening Modal */}
      {activePack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overscroll-contain">
          <div className="w-full max-w-2xl rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-5 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto overscroll-y-contain">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                {selectedPackCons
                  ? `Elige cartas para ${CONSUMABLE_CATALOG[selectedPackCons].name}`
                  : 'Elige 1 carta del Sobre'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedPackCons(null);
                  onClosePack();
                }}
                className="min-h-[40px] px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-600 dark:text-neutral-300"
              >
                Saltar
              </button>
            </div>

            {selectedPackCons ? (
              <div className="space-y-4">
                <p className="text-xs text-neutral-600 dark:text-neutral-300">
                  {CONSUMABLE_CATALOG[selectedPackCons].description} (Selecciona hasta{' '}
                  {CONSUMABLE_CATALOG[selectedPackCons].targetCount})
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  {sampleCards.map((card) => {
                    const isSel = selectedSampleIds.includes(card.id);
                    return (
                      <PlayingCard
                        key={card.id}
                        card={card}
                        selected={isSel}
                        size="md"
                        onClick={() => {
                          const max = CONSUMABLE_CATALOG[selectedPackCons].targetCount;
                          setSelectedSampleIds((prev) =>
                            prev.includes(card.id)
                              ? prev.filter((id) => id !== card.id)
                              : prev.length < max
                                ? [...prev, card.id]
                                : [...prev.slice(1), card.id],
                          );
                        }}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPackCons(null)}
                    className="min-h-[44px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-bold text-neutral-700 dark:text-neutral-200"
                  >
                    Atrás
                  </button>
                  <button
                    type="button"
                    disabled={selectedSampleIds.length === 0}
                    onClick={() => {
                      onPickPackConsumable(selectedPackCons, selectedSampleIds);
                      setSelectedPackCons(null);
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-neutral-900 dark:bg-white text-xs font-bold text-white dark:text-neutral-950 disabled:opacity-40"
                  >
                    Aplicar ahora
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activePack.jokers?.map((jid) => {
                  const def = JOKER_CATALOG[jid];
                  const full = run.jokers.length >= run.maxJokers;
                  return (
                    <div
                      key={jid}
                      className="flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5"
                    >
                      <div className="flex flex-col items-center text-center">
                        <JokerArtworkSvg id={jid} className="w-14 h-14" />
                        <span className="mt-2 text-xs font-semibold text-neutral-500">
                          {def.rarity}
                        </span>
                        <div className="text-sm font-extrabold text-neutral-900 dark:text-white">
                          {def.name}
                        </div>
                        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                          {def.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={full}
                        onClick={() => onPickPackJoker(jid)}
                        className="mt-3 min-h-[44px] w-full rounded-xl bg-neutral-900 dark:bg-white text-xs font-bold text-white dark:text-neutral-950 disabled:opacity-40"
                      >
                        {full ? 'Huecos llenos' : 'Elegir'}
                      </button>
                    </div>
                  );
                })}

                {activePack.consumables?.map((cid) => {
                  const def = CONSUMABLE_CATALOG[cid];
                  const full = run.consumables.length >= run.maxConsumables;
                  return (
                    <div
                      key={cid}
                      className="flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5"
                    >
                      <div className="flex flex-col items-center text-center">
                        <ConsumableArtworkSvg id={cid} className="w-12 h-12" />
                        <div className="mt-2 text-sm font-extrabold text-neutral-900 dark:text-white">
                          {def.name}
                        </div>
                        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                          {def.description}
                        </p>
                      </div>
                      <div className="mt-3 space-y-1.5">
                        <button
                          type="button"
                          onClick={() => handleStartTargetedPackCons(cid)}
                          className="min-h-[44px] w-full rounded-xl bg-neutral-900 dark:bg-white text-xs font-bold text-white dark:text-neutral-950"
                        >
                          Usar ahora
                        </button>
                        <button
                          type="button"
                          disabled={full}
                          onClick={() => onStorePackConsumable(cid)}
                          className="min-h-[40px] w-full rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 disabled:opacity-40"
                        >
                          {full ? 'Huecos llenos' : 'Guardar'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {activePack.cards?.map((card) => (
                  <div
                    key={card.id}
                    className="flex flex-col items-center justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5"
                  >
                    <PlayingCard card={card} size="md" />
                    <div className="mt-2 text-center text-xs font-bold text-neutral-900 dark:text-white">
                      {RANK_NAMES[card.rank]} de {SUIT_NAMES[card.suit]}
                    </div>
                    <button
                      type="button"
                      onClick={() => onPickPackCard(card)}
                      className="mt-3 min-h-[44px] w-full rounded-xl bg-neutral-900 dark:bg-white text-xs font-bold text-white dark:text-neutral-950"
                    >
                      Añadir a Baraja
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
