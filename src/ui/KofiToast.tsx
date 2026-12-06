import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { KofiCupSvg } from '../svg/ItemArt';

export const KOFI_URL = 'https://ko-fi.com/U1D02BMLEE';
const INITIAL_DELAY_MS = 120_000; // 2 minutos
const RECURRING_DELAY_MS = 600_000; // 10 minutos

export const KofiToast: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const nextShowAtRef = useRef<number>(Date.now() + INITIAL_DELAY_MS);
  const timerRef = useRef<number | null>(null);

  const scheduleNext = (delayMs: number) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    nextShowAtRef.current = Date.now() + delayMs;
    timerRef.current = window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        setVisible(true);
      }
    }, delayMs);
  };

  useEffect(() => {
    scheduleNext(INITIAL_DELAY_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !visible) {
        if (Date.now() >= nextShowAtRef.current) {
          setVisible(true);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const dismissAndReschedule = () => {
    setVisible(false);
    scheduleNext(RECURRING_DELAY_MS);
  };

  if (!visible) return null;

  return (
    <aside
      role="status"
      aria-label="Apoya a Briscatro by XivIoT"
      className="fixed bottom-20 lg:bottom-5 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-4 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white">
            <KofiCupSvg className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-neutral-900 dark:text-white">
              ¿Disfrutas de Briscatro by XivIoT?
            </p>
            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Es 100 % gratuito y sin anuncios. Puedes invitar a un café para apoyar nuevas cartas y actualizaciones.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissAndReschedule}
          aria-label="Cerrar aviso de donación"
          className="inline-flex min-h-[44px] min-w-[44px] -mt-2 -mr-2 items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={dismissAndReschedule}
          className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
        >
          Ahora no
        </button>
        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={dismissAndReschedule}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-neutral-900 dark:bg-white px-4 py-2 text-xs font-bold text-white dark:text-neutral-950 hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <KofiCupSvg className="w-4 h-4" />
          Donación
        </a>
      </div>
    </aside>
  );
};
