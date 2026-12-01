import { clsx } from 'clsx';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TR_CHAPTER_META } from '../data/trKeywords';
import type { Translations } from '../i18n/translations';
import type { AtaChapter, ChapterVariant, Locale } from '../types/ata';

export interface ScrubberItem {
  chapter: AtaChapter;
  primaryVariant: ChapterVariant;
}

interface ChapterScrubberProps {
  items: ScrubberItem[];
  activeCode: string | null;
  onSelectChapter: (code: string, behavior: ScrollBehavior) => void;
  t: Translations;
  locale: Locale;
  headerOffset: number;
}

export function ChapterScrubber({
  items,
  activeCode,
  onSelectChapter,
  t,
  locale,
  headerOffset,
}: ChapterScrubberProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [railHeight, setRailHeight] = useState(480);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubIndex, setScrubIndex] = useState(0);
  const [pointerTopPx, setPointerTopPx] = useState(0);
  const lastVibratedCodeRef = useRef<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Always keep scrubber strictly ascending 00 -> 99
  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.chapter.numericCode - b.chapter.numericCode),
    [items]
  );

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.height > 0) {
          setRailHeight(entry.contentRect.height);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activeIndex = useMemo(() => {
    if (isScrubbing) return Math.min(scrubIndex, Math.max(0, sortedItems.length - 1));
    if (!activeCode) return 0;
    const idx = sortedItems.findIndex((item) => item.chapter.code === activeCode);
    return idx >= 0 ? idx : 0;
  }, [isScrubbing, scrubIndex, activeCode, sortedItems]);

  // Compute which tick labels stay visible so numbers never collide vertically
  const labeledIndices = useMemo(() => {
    const count = sortedItems.length;
    if (count === 0) return new Set<number>();
    const maxLabels = Math.max(4, Math.floor((railHeight - 16) / 17));
    if (count <= maxLabels) {
      return new Set(sortedItems.map((_, idx) => idx));
    }
    const set = new Set<number>([0, count - 1]);
    const step = (count - 1) / (maxLabels - 1);
    for (let i = 1; i < maxLabels - 1; i += 1) {
      const idx = Math.round(i * step);
      // Avoid crowding near the final index
      if (count - 1 - idx >= 2) {
        set.add(idx);
      }
    }
    return set;
  }, [sortedItems, railHeight]);

  const jumpFromClientY = useCallback(
    (clientY: number, behavior: ScrollBehavior) => {
      const rail = railRef.current;
      if (!rail || sortedItems.length === 0) return;
      const rect = rail.getBoundingClientRect();
      const pad = 8;
      const usableHeight = Math.max(1, rect.height - pad * 2);
      const clampedY = Math.max(0, Math.min(usableHeight, clientY - rect.top - pad));
      const ratio = clampedY / usableHeight;
      const idx = Math.min(
        sortedItems.length - 1,
        Math.max(0, Math.round(ratio * (sortedItems.length - 1)))
      );

      setScrubIndex(idx);
      setPointerTopPx(Math.max(28, Math.min(rect.height - 28, clientY - rect.top)));

      const target = sortedItems[idx];
      if (target) {
        if (lastVibratedCodeRef.current !== target.chapter.code) {
          lastVibratedCodeRef.current = target.chapter.code;
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(4);
          }
          onSelectChapter(target.chapter.code, behavior);
        }
      }
    },
    [sortedItems, onSelectChapter]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lastVibratedCodeRef.current = null;
    setIsScrubbing(true);
    jumpFromClientY(e.clientY, prefersReducedMotion ? 'auto' : 'smooth');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    jumpFromClientY(e.clientY, 'instant');
  };

  const finishScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsScrubbing(false);
    lastVibratedCodeRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (sortedItems.length === 0) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown') nextIdx = Math.min(sortedItems.length - 1, activeIndex + 1);
    else if (e.key === 'ArrowUp') nextIdx = Math.max(0, activeIndex - 1);
    else if (e.key === 'PageDown') nextIdx = Math.min(sortedItems.length - 1, activeIndex + 5);
    else if (e.key === 'PageUp') nextIdx = Math.max(0, activeIndex - 5);
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = sortedItems.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = sortedItems[nextIdx];
      if (target) {
        setScrubIndex(nextIdx);
        onSelectChapter(target.chapter.code, prefersReducedMotion ? 'auto' : 'smooth');
      }
    }
  };

  if (sortedItems.length <= 1) {
    return null;
  }

  const currentItem = sortedItems[activeIndex] ?? sortedItems[0];
  const trMeta = TR_CHAPTER_META[currentItem.chapter.code];

  return (
    <aside
      aria-label={t.scrubberLabel}
      className="fixed right-0 z-30 flex items-stretch select-none"
      style={{
        top: `${headerOffset + 8}px`,
        bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        right: 'env(safe-area-inset-right, 0px)',
      }}
    >
      {/* Floating Cockpit Readout Loupe while scrubbing */}
      <AnimatePresence>
        {isScrubbing && currentItem && (
          <motion.div
            key="scrubber-loupe"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, x: 8 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, x: 6 }}
            transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.6 }}
            style={{ top: `${pointerTopPx}px` }}
            className="pointer-events-none absolute right-11 w-60 -translate-y-1/2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)]/98 p-3 shadow-xl backdrop-blur-md sm:right-12 sm:w-68"
          >
            <div className="flex items-start gap-2.5">
              <div className="flex h-11 w-12 shrink-0 items-center justify-center rounded-md border border-[var(--accent-amber)]/40 bg-[var(--accent-amber-soft)] font-mono text-xl font-semibold tabular-nums text-[var(--accent-amber)]">
                {currentItem.chapter.code}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  lang="en"
                  className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--ink-primary)]"
                >
                  {currentItem.primaryVariant.title}
                </p>
                {locale === 'tr' && trMeta && (
                  <p className="mt-0.5 truncate text-[11px] font-medium text-[var(--accent-primary)]">
                    {trMeta.trTitle}
                  </p>
                )}
                <p className="mt-1 font-mono text-[10px] text-[var(--ink-muted)]">
                  {currentItem.primaryVariant.subsystems.length > 0
                    ? t.subsystemsCount(currentItem.primaryVariant.subsystems.length)
                    : t.noSubsystems}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Right-Edge Index Rail */}
      <div
        ref={railRef}
        role="slider"
        tabIndex={0}
        aria-label={t.scrubberLabel}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={sortedItems.length - 1}
        aria-valuenow={activeIndex}
        aria-valuetext={`ATA ${currentItem.chapter.code} ${currentItem.primaryVariant.title}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishScrub}
        onPointerCancel={finishScrub}
        onKeyDown={handleKeyDown}
        className={clsx(
          'scrubber-rail no-select relative flex w-8 flex-col items-center justify-between rounded-l-lg py-2 transition-colors sm:w-9',
          isScrubbing
            ? 'bg-[var(--bg-surface)]/95 shadow-md ring-1 ring-[var(--border-strong)]'
            : 'bg-[var(--bg-canvas)]/75 backdrop-blur-xs hover:bg-[var(--bg-surface)]/90'
        )}
      >
        {sortedItems.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          const showLabel = labeledIndices.has(idx);

          if (!showLabel) {
            return (
              <span
                key={item.chapter.code}
                aria-hidden="true"
                className={clsx(
                  'h-px transition-all',
                  isCurrent
                    ? 'w-3.5 bg-[var(--accent-amber)]'
                    : 'w-1.5 bg-[var(--border-strong)]/60'
                )}
              />
            );
          }

          return (
            <span
              key={item.chapter.code}
              aria-hidden="true"
              className={clsx(
                'font-mono text-[10px] leading-none tabular-nums transition-transform',
                isCurrent
                  ? 'scale-110 font-bold text-[var(--accent-amber)]'
                  : 'font-medium text-[var(--ink-muted)]'
              )}
            >
              {item.chapter.code}
            </span>
          );
        })}
      </div>
    </aside>
  );
}
