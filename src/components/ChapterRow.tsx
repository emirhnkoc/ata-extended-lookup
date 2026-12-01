import { Tabs } from '@base-ui/react/tabs';
import { clsx } from 'clsx';
import { ChevronDown, Copy, Maximize2, Shield, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TR_CHAPTER_META } from '../data/trKeywords';
import type { Translations } from '../i18n/translations';
import type { FilteredChapterResult } from '../lib/search';
import type { AtaChapter, ChapterVariant, Locale, SubsystemEntry } from '../types/ata';
import { HighlightText } from './HighlightText';

interface ChapterRowProps {
  result: FilteredChapterResult;
  query: string;
  locale: Locale;
  t: Translations;
  isFavorite: boolean;
  onToggleFavorite: (code: string) => void;
  onCopy: (text: string, label: string, flashEl?: HTMLElement | null) => void;
  onOpenDrawer: (chapter: AtaChapter, variantId: string) => void;
  headerOffset: number;
}

export function ChapterRow({
  result,
  query,
  locale,
  t,
  isFavorite,
  onToggleFavorite,
  onCopy,
  onOpenDrawer,
  headerOffset,
}: ChapterRowProps) {
  const { chapter, visibleVariants, matchedSubsystemCodes, hasSubsystemMatch, preferredVariantId } =
    result;

  const [selectedVariantId, setSelectedVariantId] = useState(preferredVariantId);
  const [detailsOpen, setDetailsOpen] = useState(hasSubsystemMatch);

  // Sync preferred variant when search query or scope changes
  useEffect(() => {
    setSelectedVariantId(preferredVariantId);
  }, [preferredVariantId]);

  // Auto-open subsystem <details> when search hits inside a subsystem
  useEffect(() => {
    if (query.trim().length > 0) {
      setDetailsOpen(hasSubsystemMatch);
    } else {
      setDetailsOpen(false);
    }
  }, [query, hasSubsystemMatch]);

  const activeVariant: ChapterVariant =
    visibleVariants.find((v) => v.id === selectedVariantId) ?? visibleVariants[0];

  const trMeta = TR_CHAPTER_META[chapter.code];
  const matchedCodesSet = new Set(matchedSubsystemCodes[activeVariant.id] ?? []);
  const subsystemsToRender: SubsystemEntry[] =
    query.trim() && matchedCodesSet.size > 0
      ? activeVariant.subsystems.filter((s) => matchedCodesSet.has(s.code))
      : activeVariant.subsystems;

  const langAttr = locale === 'tr' ? 'en' : undefined;

  return (
    <article
      id={`ata-${chapter.code}`}
      data-ata-chapter={chapter.code}
      style={{ scrollMarginTop: `${headerOffset + 12}px` }}
      className="group border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-4 transition-colors sm:px-5"
    >
      <div className="flex items-start gap-3 sm:gap-5">
        {/* ATA Number Index */}
        <button
          type="button"
          onClick={(e) =>
            onCopy(
              `ATA ${chapter.code} - ${activeVariant.title}`,
              `ATA ${chapter.code}`,
              e.currentTarget.closest('article')
            )
          }
          title={t.copyChapter}
          aria-label={`${t.copyChapter}: ATA ${chapter.code}`}
          className="hover-surface flex w-12 shrink-0 flex-col items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-1.5 font-mono sm:w-14"
        >
          <span className="text-lg font-semibold leading-none tabular-nums text-[var(--accent-primary)] sm:text-xl">
            {chapter.code}
          </span>
          <span className="mt-1 text-[10px] leading-none text-[var(--ink-muted)]">
            {chapter.sourceChapter}
          </span>
        </button>

        {/* Chapter Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h3
                  lang={langAttr}
                  className="min-w-0 max-w-full break-words [overflow-wrap:anywhere] text-base font-semibold leading-snug text-[var(--ink-primary)]"
                >
                  <HighlightText text={activeVariant.title} query={query} />
                </h3>

                {activeVariant.scope === 'military' && (
                  <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-amber)]/30 bg-[var(--accent-amber-soft)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent-amber)]">
                    <Shield className="h-3 w-3" aria-hidden="true" />
                    {t.militaryTag}
                  </span>
                )}
              </div>

              {locale === 'tr' && trMeta && (
                <p className="mt-0.5 text-xs font-medium text-[var(--accent-primary)]">
                  <HighlightText text={trMeta.trTitle} query={query} />
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleFavorite(chapter.code)}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? t.removeFavorite : t.addFavorite}
                title={isFavorite ? t.removeFavorite : t.addFavorite}
                className="hover-surface inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--ink-muted)]"
              >
                <Star
                  className={clsx(
                    'h-4 w-4',
                    isFavorite && 'fill-[var(--accent-amber)] text-[var(--accent-amber)]'
                  )}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={(e) =>
                  onCopy(
                    `ATA ${chapter.code} - ${activeVariant.title}`,
                    `ATA ${chapter.code}`,
                    e.currentTarget.closest('article')
                  )
                }
                aria-label={`${t.copyChapter}: ATA ${chapter.code}`}
                title={t.copyChapter}
                className="hover-surface inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--ink-secondary)]"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenDrawer(chapter, activeVariant.id)}
                aria-label={`${t.openDetails}: ATA ${chapter.code}`}
                title={t.openDetails}
                className="hover-surface inline-flex h-9 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--ink-primary)]"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                <span className="hidden sm:inline">{t.openDetails}</span>
              </button>
            </div>
          </div>

          {/* Multi-variant tabs (Chapters 42, 46, 72) */}
          {visibleVariants.length > 1 && (
            <Tabs.Root
              value={activeVariant.id}
              onValueChange={(val) => setSelectedVariantId(String(val))}
              className="mt-2.5"
            >
              <Tabs.List className="chip-scroller flex items-center gap-1 overflow-x-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1">
                {visibleVariants.map((v) => (
                  <Tabs.Tab
                    key={v.id}
                    value={v.id}
                    className={clsx(
                      'shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                      v.id === activeVariant.id
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    {v.label}
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.Root>
          )}

          {/* Definition preview */}
          {activeVariant.definition && (
            <p
              lang={langAttr}
              className="mt-2 max-w-[68ch] line-clamp-2 text-sm leading-relaxed text-[var(--ink-secondary)]"
            >
              <HighlightText text={activeVariant.definition} query={query} />
            </p>
          )}

          {/* Inline Subsystems disclosure (<details> keeps content Ctrl+F searchable) */}
          {activeVariant.subsystems.length > 0 ? (
            <details
              open={detailsOpen}
              onToggle={(e) => setDetailsOpen(e.currentTarget.open)}
              className="mt-3"
            >
              <summary className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]">
                <ChevronDown
                  className={clsx(
                    'h-3.5 w-3.5 transition-transform duration-150',
                    detailsOpen && 'rotate-180'
                  )}
                  aria-hidden="true"
                />
                <span>
                  {detailsOpen
                    ? t.hideSubsystems(subsystemsToRender.length)
                    : t.showSubsystems(activeVariant.subsystems.length)}
                </span>
              </summary>

              <ul className="mt-2 divide-y divide-[var(--border-subtle)] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                {subsystemsToRender.map((sub) => (
                  <li key={sub.code} className="flex items-start justify-between gap-2 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent-primary)]">
                          <HighlightText text={sub.code} query={query} />
                        </span>
                        <span lang={langAttr} className="text-xs font-medium text-[var(--ink-primary)]">
                          <HighlightText text={sub.title} query={query} />
                        </span>
                      </div>
                      {sub.definition && (
                        <p
                          lang={langAttr}
                          className="mt-0.5 max-w-[66ch] text-xs leading-relaxed text-[var(--ink-secondary)]"
                        >
                          <HighlightText text={sub.definition} query={query} />
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) =>
                        onCopy(
                          `ATA ${sub.code} - ${sub.title}`,
                          `ATA ${sub.code}`,
                          e.currentTarget.closest('li')
                        )
                      }
                      aria-label={`${t.copySubsystem}: ATA ${sub.code}`}
                      title={t.copySubsystem}
                      className="hover-surface inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-[var(--ink-muted)]"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            <p className="mt-2 font-mono text-[11px] text-[var(--ink-muted)]">{t.noSubsystems}</p>
          )}
        </div>
      </div>
    </article>
  );
}
