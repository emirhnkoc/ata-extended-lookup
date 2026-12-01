import { Dialog } from '@base-ui/react/dialog';
import { Tabs } from '@base-ui/react/tabs';
import { clsx } from 'clsx';
import { Copy, FileText, Search, Shield, Star, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { TR_CHAPTER_META } from '../data/trKeywords';
import type { Translations } from '../i18n/translations';
import { normalizeSearchText } from '../lib/search';
import type { AtaChapter, ChapterVariant, Locale } from '../types/ata';
import { HighlightText } from './HighlightText';

interface ChapterDrawerProps {
  chapter: AtaChapter | null;
  initialVariantId: string | null;
  visibleVariants: ChapterVariant[];
  onClose: () => void;
  locale: Locale;
  t: Translations;
  isFavorite: boolean;
  onToggleFavorite: (code: string) => void;
  onCopy: (text: string, label: string, flashEl?: HTMLElement | null) => void;
}

export function ChapterDrawer({
  chapter,
  initialVariantId,
  visibleVariants,
  onClose,
  locale,
  t,
  isFavorite,
  onToggleFavorite,
  onCopy,
}: ChapterDrawerProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [subFilter, setSubFilter] = useState('');

  useEffect(() => {
    if (chapter) {
      setSelectedVariantId(initialVariantId ?? visibleVariants[0]?.id ?? chapter.variants[0]?.id ?? '');
      setSubFilter('');
    }
  }, [chapter, initialVariantId, visibleVariants]);

  const variantsToUse = visibleVariants.length > 0 ? visibleVariants : (chapter?.variants ?? []);
  const activeVariant =
    variantsToUse.find((v) => v.id === selectedVariantId) ?? variantsToUse[0] ?? null;

  const filteredSubs = useMemo(() => {
    if (!activeVariant) return [];
    const q = normalizeSearchText(subFilter);
    if (!q) return activeVariant.subsystems;
    return activeVariant.subsystems.filter(
      (s) =>
        normalizeSearchText(s.code).includes(q) ||
        normalizeSearchText(s.title).includes(q) ||
        normalizeSearchText(s.definition).includes(q)
    );
  }, [activeVariant, subFilter]);

  const trMeta = chapter ? TR_CHAPTER_META[chapter.code] : undefined;
  const langAttr = locale === 'tr' ? 'en' : undefined;

  return (
    <Dialog.Root
      open={Boolean(chapter)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs transition-opacity" />
        <Dialog.Popup
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-full sm:max-w-2xl sm:rounded-none sm:border-t-0 sm:border-l"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          {chapter && activeVariant && (
            <>
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-4 sm:px-6">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] font-mono">
                    <span className="text-xl font-bold leading-none tabular-nums text-[var(--accent-primary)]">
                      {chapter.code}
                    </span>
                    <span className="mt-1 text-[10px] leading-none text-[var(--ink-muted)]">
                      {chapter.sourceChapter}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <Dialog.Title
                      lang={langAttr}
                      className="text-base font-semibold leading-snug text-[var(--ink-primary)] sm:text-lg"
                    >
                      {activeVariant.title}
                    </Dialog.Title>
                    {locale === 'tr' && trMeta && (
                      <p className="mt-0.5 text-sm font-medium text-[var(--accent-primary)]">
                        {trMeta.trTitle}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)]">
                      <span className="font-mono">
                        {t.sourceLabel} {chapter.sourceChapter}
                      </span>
                      <span className="rounded bg-[var(--bg-inset)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                        {t.groupNames[chapter.group]}
                      </span>
                      {activeVariant.scope === 'military' && (
                        <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-amber)]/30 bg-[var(--accent-amber-soft)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent-amber)]">
                          <Shield className="h-3 w-3" aria-hidden="true" />
                          {t.militaryTag}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(chapter.code)}
                    aria-pressed={isFavorite}
                    aria-label={isFavorite ? t.removeFavorite : t.addFavorite}
                    className="hover-surface inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--ink-muted)]"
                  >
                    <Star
                      className={clsx(
                        'h-4 w-4',
                        isFavorite && 'fill-[var(--accent-amber)] text-[var(--accent-amber)]'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <Dialog.Close
                    aria-label={t.closeDetails}
                    className="hover-surface inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Dialog.Close>
                </div>
              </div>

              {/* Drawer Scrollable Body */}
              <div className="custom-scroller flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
                {/* Multi-variant selector */}
                {variantsToUse.length > 1 && (
                  <Tabs.Root
                    value={activeVariant.id}
                    onValueChange={(val) => setSelectedVariantId(String(val))}
                  >
                    <Tabs.List className="chip-scroller flex items-center gap-1 overflow-x-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1">
                      {variantsToUse.map((v) => (
                        <Tabs.Tab
                          key={v.id}
                          value={v.id}
                          className={clsx(
                            'shrink-0 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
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

                {/* Copy Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={(e) =>
                      onCopy(
                        `ATA ${chapter.code} - ${activeVariant.title}`,
                        `ATA ${chapter.code}`,
                        e.currentTarget
                      )
                    }
                    className="hover-surface inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)]"
                  >
                    <Copy className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{t.copyCodeTitle}</span>
                  </button>

                  {activeVariant.definition && (
                    <button
                      type="button"
                      onClick={(e) =>
                        onCopy(
                          `ATA ${chapter.code} - ${activeVariant.title}\n\n${activeVariant.definition}`,
                          `ATA ${chapter.code} ${t.definitionHeading}`,
                          e.currentTarget
                        )
                      }
                      className="hover-surface inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.copyDefinition}</span>
                    </button>
                  )}
                </div>

                {/* System Definition */}
                {activeVariant.definition && (
                  <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                    <h2 className="text-xs font-semibold text-[var(--ink-muted)]">
                      {t.definitionHeading}
                    </h2>
                    <p
                      lang={langAttr}
                      className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[var(--ink-primary)]"
                    >
                      {activeVariant.definition}
                    </p>
                  </section>
                )}

                {/* Subsystems List */}
                <section>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {t.subsystemsHeading}{' '}
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        ({activeVariant.subsystems.length})
                      </span>
                    </h2>
                  </div>

                  {activeVariant.subsystems.length > 5 && (
                    <div className="relative mt-2.5">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={subFilter}
                        onChange={(e) => setSubFilter(e.target.value)}
                        placeholder={t.filterSubsystemsPlaceholder}
                        aria-label={t.filterSubsystemsPlaceholder}
                        className="h-10 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pr-3 pl-9 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] sm:text-sm"
                      />
                    </div>
                  )}

                  {filteredSubs.length > 0 ? (
                    <ul className="mt-3 divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                      {filteredSubs.map((sub) => (
                        <li
                          key={sub.code}
                          className="flex items-start justify-between gap-3 px-3.5 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2.5">
                              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent-primary)]">
                                <HighlightText text={sub.code} query={subFilter} />
                              </span>
                              <span
                                lang={langAttr}
                                className="text-sm font-medium text-[var(--ink-primary)]"
                              >
                                <HighlightText text={sub.title} query={subFilter} />
                              </span>
                            </div>
                            {sub.definition && (
                              <p
                                lang={langAttr}
                                className="mt-1 max-w-[66ch] text-xs leading-relaxed text-[var(--ink-secondary)]"
                              >
                                <HighlightText text={sub.definition} query={subFilter} />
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
                            className="hover-surface inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)]"
                          >
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 rounded-md border border-dashed border-[var(--border-subtle)] p-4 text-center text-xs text-[var(--ink-muted)]">
                      {t.noSubsystems}
                    </p>
                  )}
                </section>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
