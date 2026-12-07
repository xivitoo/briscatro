import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Flame,
  Layers,
  RotateCcw,
  Share,
  Sparkles,
  Store,
  Trophy,
  X,
} from 'lucide-react';
import {
  BAZA_TYPES,
  RANK_BASE_CHIPS,
  RANK_NAMES,
  RANK_STRENGTH,
  RANKS,
  SUITS,
  SUIT_NAMES,
} from '../data/catalog';
import { SuitGlyph } from '../svg/CardArt';
import type { BazaTypeId, PersistentRecords, RunState } from '../types';
import { PlayingCard } from './PlayingCard';

export const DeckViewerPanel: React.FC<{
  run: RunState;
  onClose?: () => void;
}> = ({ run, onClose }) => {
  const inRoundIds = new Set(run.round?.drawPile.map((c) => c.id) || []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold text-neutral-900 dark:text-white">
            Baraja Completa ({run.playerDeck.length} cartas)
          </h3>
          {run.round && (
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              Quedan{' '}
              {run.round.drawPile.length +
                (run.round.muestra && !run.round.muestraTaken ? 1 : 0)}{' '}
              cartas sin robar en esta ronda.
            </p>
          )}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor de baraja"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        {SUITS.map((suit) => {
          const cards = run.playerDeck
            .filter((c) => c.suit === suit)
            .sort((a, b) => RANK_STRENGTH[b.rank] - RANK_STRENGTH[a.rank]);
          return (
            <div
              key={suit}
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5"
            >
              <div className="flex items-center gap-2 mb-3">
                <SuitGlyph suit={suit} className="w-5 h-5" />
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-neutral-800 dark:text-neutral-200">
                  {SUIT_NAMES[suit]} ({cards.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {cards.map((c) => (
                  <div
                    key={c.id}
                    className={
                      run.round && !inRoundIds.has(c.id) && run.round.muestra?.id !== c.id
                        ? 'opacity-45'
                        : ''
                    }
                  >
                    <PlayingCard card={c} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BazaTypesPanel: React.FC<{
  run: RunState;
  onClose?: () => void;
}> = ({ run, onClose }) => {
  const order: BazaTypeId[] = ['blanca', 'figuras', 'brisca', 'fallo', 'arrastre'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold text-neutral-900 dark:text-white">
            Tipos de Baza y Reglas
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            Jerarquía: As (25) &gt; Tres (20) &gt; Rey (12) &gt; Caballo (10) &gt; Sota (8) &gt; 7..2
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar tipos de baza"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {order.map((id) => {
          const info = BAZA_TYPES[id];
          const lvl = run.bazaLevels[id] || 1;
          const chips = info.baseChips + (lvl - 1) * info.chipsPerLevel;
          const mult = info.baseMult + (lvl - 1) * info.multPerLevel;
          return (
            <div
              key={id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-extrabold text-neutral-900 dark:text-white">
                    {info.name}
                  </span>
                  <span className="text-xs sm:text-sm font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                    Niv. {lvl}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 mt-0.5">
                  {info.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 font-mono-tabular text-sm sm:text-base font-extrabold shrink-0">
                <span className="rounded-lg bg-blue-600/15 px-2.5 py-1 text-blue-700 dark:text-blue-300">
                  {chips}
                </span>
                <span className="text-neutral-400">×</span>
                <span className="rounded-lg bg-red-600/15 px-2.5 py-1 text-red-700 dark:text-red-300">
                  {mult}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 space-y-2 leading-relaxed">
        <p>
          <strong>Cambio del Siete:</strong> Mientras queden cartas en el mazo y tengas el 7 de Triunfo, puedes intercambiarlo por la Muestra antes de jugar.
        </p>
        <p>
          <strong>Cantar las 40 / 20:</strong> Con Rey y Caballo del mismo palo en mano, canta las 40 (Triunfo: +80 base escalables y +3 Doblones) o las 20 (+40 base y +1 Doblón).
        </p>
        <p>
          <strong>Arrastre obligatorio:</strong> Al agotarse el mazo (0 cartas), si sales segundo debes asistir al palo y superar la carta rival si puedes; si no tienes, debes fallar con Triunfo. Todas las bazas ganadas en Arrastre reciben <strong>x1.5 Mult</strong>.
        </p>
      </div>
    </div>
  );
};

export const ModalShell: React.FC<{
  children: React.ReactNode;
  onClose: () => void;
}> = ({ children, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6 overscroll-contain"
    onClick={onClose}
  >
    <div
      className="w-full max-w-3xl max-h-[88dvh] overflow-y-auto overscroll-y-contain rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-4 sm:p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  </div>
);

type GuideTab = 'basico' | 'brisca' | 'puntuacion' | 'taberna';

export const HowToPlayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<GuideTab>('basico');

  const sortedRanks = [...RANKS].sort((a, b) => RANK_STRENGTH[b] - RANK_STRENGTH[a]);
  const bazaOrder: BazaTypeId[] = ['blanca', 'figuras', 'brisca', 'fallo', 'arrastre'];

  return (
    <ModalShell onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Guía de Briscatro by XivIoT
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
              Cómo jugar y mecánicas
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Guide Section Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 p-1.5">
          <button
            type="button"
            onClick={() => setTab('basico')}
            className={`min-h-[44px] rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'basico'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-300'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            Básico
          </button>
          <button
            type="button"
            onClick={() => setTab('brisca')}
            className={`min-h-[44px] rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'brisca'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-300'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            Brisca
          </button>
          <button
            type="button"
            onClick={() => setTab('puntuacion')}
            className={`min-h-[44px] rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'puntuacion'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-300'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            Fichas × Mult
          </button>
          <button
            type="button"
            onClick={() => setTab('taberna')}
            className={`min-h-[44px] rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'taberna'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-300'
            }`}
          >
            <Store className="w-4 h-4 shrink-0" />
            La Taberna
          </button>
        </div>

        {/* Tab 1: Básico */}
        {tab === 'basico' && (
          <div className="space-y-4 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-2">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                Objetivo de la partida
              </h4>
              <p>
                Supera <strong>8 Apuestas</strong> (cada una con Ciega Pequeña, Ciega Grande y{' '}
                <strong>Ciega Jefe</strong>). En cada ronda juegas bazas 1 contra 1 frente al Rival
                para alcanzar el objetivo de puntos antes de quedarte sin cartas.
              </p>
              <p>
                En cuanto alcanzas el objetivo, puedes pulsar{' '}
                <strong>«¡Ciega Superada! Ir a La Taberna»</strong> para cobrar al instante o seguir
                jugando las bazas restantes para conseguir más Doblones y escalar comodines.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-2.5">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                Jerarquía y Fichas base de las cartas
              </h4>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                Orden de fuerza de mayor a menor y sus Fichas al ganar una baza:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {sortedRanks.map((rank, i) => (
                  <div
                    key={rank}
                    className="flex items-center justify-between rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2"
                  >
                    <span className="font-bold text-neutral-900 dark:text-white text-xs sm:text-sm">
                      {i + 1}. {RANK_NAMES[rank]}
                    </span>
                    <span className="font-mono-tabular text-xs font-extrabold text-blue-600 dark:text-blue-400">
                      {RANK_BASE_CHIPS[rank]}F
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-1.5">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                ¿Quién gana cada baza?
              </h4>
              <p>
                Al empezar la ronda se revela <strong>La Muestra</strong> bajo el mazo: su palo es el{' '}
                <strong>Triunfo</strong>. Si hay cartas de Triunfo en la mesa, gana el Triunfo más alto;
                si no, gana la carta más alta del <strong>palo de salida</strong> (el primero que jugó).
                Solo puntúas cuando ganas la baza.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Reglas especiales de Brisca */}
        {tab === 'brisca' && (
          <div className="space-y-3.5 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-1.5">
              <h4 className="font-extrabold text-amber-900 dark:text-amber-300">
                1. El Cambio del Siete
              </h4>
              <p>
                Mientras queden cartas sin robar en el mazo y tengas el <strong>7 de Triunfo</strong>{' '}
                en tu mano, aparecerá el botón <strong>«Cambiar 7 por Muestra»</strong> antes de
                jugar carta para intercambiarlo al instante y potenciar Parroquianos asociados.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-1.5">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                2. Cantar las 40 y las 20
              </h4>
              <p>
                Si reúnes en mano <strong>Rey (12) y Caballo (11)</strong> del mismo palo durante tu
                turno (antes de echar carta), podrás cantar:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Las 40 (palo de Triunfo):</strong> +80 puntos base escalables y{' '}
                  <strong>+3 Doblones</strong>.
                </li>
                <li>
                  <strong>Las 20 (otro palo):</strong> +40 puntos base escalables y{' '}
                  <strong>+1 Doblón</strong>.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/60 dark:bg-red-950/20 p-4 space-y-1.5">
              <h4 className="font-extrabold text-red-900 dark:text-red-300">
                3. Fase de Arrastre obligatorio (x1.5 Mult)
              </h4>
              <p>
                Cuando quedan <strong>0 cartas en el mazo</strong> (o desde el turno 1 ante el Jefe{' '}
                <em>Arrastre Total</em>), las reglas se endurecen cuando respondes segundo:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Debes <strong>asistir al palo de salida</strong> y superar la carta rival si puedes.</li>
                <li>Si no tienes cartas de ese palo, debes <strong>fallar con Triunfo</strong> si tienes.</li>
                <li>Las cartas ilegales se oscurecen automáticamente con su motivo.</li>
                <li>
                  Recompensa: toda baza ganada en Arrastre recibe <strong>x1.5 Mult automático</strong>.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Tab 3: Puntuación Fichas × Mult */}
        {tab === 'puntuacion' && (
          <div className="space-y-4 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-2">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                Fórmula de puntuación
              </h4>
              <div className="rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-3 font-mono-tabular text-xs sm:text-sm font-bold text-center">
                <span className="text-blue-600 dark:text-blue-400">
                  (Fichas Tipo + Fichas Cartas + Bonos)
                </span>{' '}
                ×{' '}
                <span className="text-red-600 dark:text-red-400">
                  (Mult Tipo + Bonos Mult)
                </span>{' '}
                × <span className="text-amber-600 dark:text-amber-400">Producto xMult</span>
              </div>
              <p>
                Cuando ganas una baza, se puntúan <strong>tanto tu carta como la del rival</strong>,
                se aplican los Materiales y Sellos, y después se activan tus Parroquianos de izquierda
                a derecha.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                Los 5 Tipos de Baza (subibles con Reglas de Taberna)
              </h4>
              {bazaOrder.map((id) => {
                const info = BAZA_TYPES[id];
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="font-bold text-neutral-900 dark:text-white">{info.name}</div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {info.description}
                      </div>
                    </div>
                    <div className="font-mono-tabular text-xs sm:text-sm font-extrabold shrink-0">
                      <span className="text-blue-600 dark:text-blue-400">{info.baseChips}F</span> ×{' '}
                      <span className="text-red-600 dark:text-red-400">{info.baseMult}M</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Parroquianos, Mejoras y La Taberna */}
        {tab === 'taberna' && (
          <div className="space-y-3.5 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-1.5">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                Parroquianos (28 Comodines)
              </h4>
              <p>
                Son tus aliados pasivos. Puedes <strong>reordenarlos</strong> arrastrando o con las
                flechas (← / →): el orden es clave para colocar <em>El Imitador</em> a la izquierda de tu
                mejor Parroquiano, situar multiplicadores <em>xMult</em> tras sumadores <em>+Mult</em>, o
                protegerte frente a <em>El Inquisidor</em>.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-2">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                Materiales y Sellos en cartas
              </h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Oro:</strong> +3 Doblones al ganar una baza con ella.
                </li>
                <li>
                  <strong>Cristal:</strong> x2 Mult al puntuar (1/4 de probabilidad de romperse).
                </li>
                <li>
                  <strong>Acero:</strong> x1.5 Mult mientras permanezca en tu mano al ganar.
                </li>
                <li>
                  <strong>Nacarada:</strong> +12 Mult al puntuar.
                </li>
                <li>
                  <strong>Sello Rojo / Dorado:</strong> Reactiva la carta 1 vez extra (Rojo) o da +2
                  Doblones al jugarla ganes o pierdas (Dorado).
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-1.5">
              <h4 className="font-extrabold text-neutral-900 dark:text-white">
                Economía en La Taberna
              </h4>
              <p>
                Entre ciegas ganas recompensa base + <strong>1 Doblón de interés por cada 5 Doblones</strong>{' '}
                ahorrados (máx. 5, o 10 con la Baraja de Oros). Compra artículos sueltos, Sobres de
                Cartas, Conjuros, Pactos y 1 Vale permanente por Apuesta. También puedes{' '}
                <strong>omitir la Ciega Pequeña</strong> para reclamar su Etiqueta de Recompensa.
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-xl bg-neutral-900 dark:bg-white text-sm font-extrabold text-white dark:text-neutral-950 hover:opacity-90 transition-opacity"
        >
          ¡Listo para jugar!
        </button>
      </div>
    </ModalShell>
  );
};

export const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalShell onClose={onClose}>
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white">
          Instalar Briscatro by XivIoT en iOS
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <ol className="space-y-2.5 text-sm text-neutral-700 dark:text-neutral-300 list-decimal pl-5">
        <li>
          Pulsa el botón{' '}
          <strong className="inline-flex items-center gap-1">
            <Share className="w-4 h-4 inline" /> Compartir
          </strong>{' '}
          en la barra inferior de Safari.
        </li>
        <li>
          Desplázate hacia abajo y selecciona <strong>Añadir a pantalla de inicio</strong>.
        </li>
        <li>
          Confirma pulsando <strong>Añadir</strong> para jugar 100 % offline a pantalla completa.
        </li>
      </ol>
      <button
        type="button"
        onClick={onClose}
        className="w-full min-h-[44px] rounded-xl bg-neutral-900 dark:bg-white text-sm font-bold text-white dark:text-neutral-950"
      >
        Entendido
      </button>
    </div>
  </ModalShell>
);

export const RunEndScreen: React.FC<{
  victory: boolean;
  run: RunState;
  records: PersistentRecords;
  onContinueEndless?: () => void;
  onNewRun: () => void;
}> = ({ victory, run, records, onContinueEndless, onNewRun }) => (
  <section className="mx-auto max-w-xl py-10 px-4">
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8 shadow-xl text-center space-y-5">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950">
        {victory ? (
          <Trophy className="w-8 h-8 text-amber-400" />
        ) : (
          <Flame className="w-8 h-8 text-red-500" />
        )}
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Briscatro by XivIoT
        </p>
        <h2 className="mt-1 text-3xl font-extrabold text-neutral-900 dark:text-white">
          {victory ? '¡Victoria en la Apuesta 8!' : 'Fin de la Partida'}
        </h2>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
          {victory
            ? 'Has derrotado todas las Ciegas Jefe. Puedes continuar en Modo Infinito o empezar una nueva run.'
            : `Has caído en la Apuesta ${run.ante}. Tu progreso y récords han quedado guardados.`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-left">
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Apuesta alcanzada</div>
          <div className="font-mono-tabular text-xl font-extrabold text-neutral-900 dark:text-white">
            {run.ante}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Mayor baza</div>
          <div className="font-mono-tabular text-xl font-extrabold text-amber-600 dark:text-amber-400">
            {run.bestSingleBaza.toLocaleString('es-ES')}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Puntos totales</div>
          <div className="font-mono-tabular text-xl font-extrabold text-neutral-900 dark:text-white">
            {run.totalPointsEarned.toLocaleString('es-ES')}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Récord histórico</div>
          <div className="font-mono-tabular text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {records.highScoreRun.toLocaleString('es-ES')}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {victory && onContinueEndless && (
          <button
            type="button"
            onClick={onContinueEndless}
            className="flex-1 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-extrabold text-neutral-950 hover:bg-amber-400 transition-colors"
          >
            <Award className="w-4 h-4" />
            Modo Infinito
          </button>
        )}
        <button
          type="button"
          onClick={onNewRun}
          className="flex-1 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-neutral-900 dark:bg-white px-4 py-3 text-sm font-extrabold text-white dark:text-neutral-950 hover:opacity-90 transition-opacity"
        >
          <RotateCcw className="w-4 h-4" />
          Nueva Partida
        </button>
      </div>
    </div>
  </section>
);
