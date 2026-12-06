import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface TooltipProps {
  title: string;
  subtitle?: string;
  body: string;
  extra?: string;
  children: React.ReactNode;
  className?: string;
}

export const ViewportTooltip: React.FC<TooltipProps> = ({
  title,
  subtitle,
  body,
  extra,
  children,
  className = '',
}) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: -9999, left: -9999 });

  const updatePosition = () => {
    const trigger = triggerRef.current;
    const tip = tipRef.current;
    if (!trigger || !tip) return;

    const rect = trigger.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const margin = 10;

    let left = rect.left + rect.width / 2 - tipRect.width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - tipRect.width - margin));

    let top = rect.top - tipRect.height - 10;
    if (top < margin) {
      top = rect.bottom + 10;
    }
    if (top + tipRect.height > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - tipRect.height - margin);
    }

    setCoords({ top, left });
  };

  useLayoutEffect(() => {
    if (open) {
      updatePosition();
    }
  }, [open, title, body, extra]);

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => updatePosition();
    const onDocDown = (e: PointerEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    document.addEventListener('pointerdown', onDocDown);
    return () => {
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
      document.removeEventListener('pointerdown', onDocDown);
    };
  }, [open]);

  return (
    <div
      ref={triggerRef}
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
            className="fixed z-50 w-64 max-w-[calc(100vw-20px)] pointer-events-none rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-3 shadow-xl text-left"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-neutral-900 dark:text-white leading-tight">
                {title}
              </span>
              {subtitle && (
                <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 shrink-0">
                  {subtitle}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {body}
            </p>
            {extra && (
              <p className="mt-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400 leading-snug">
                {extra}
              </p>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};
