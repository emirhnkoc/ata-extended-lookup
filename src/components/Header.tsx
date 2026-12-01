import { cva } from 'class-variance-authority';
import { clsx } from 'clsx';
import { Command, Languages, Moon, Plane, Search, Star, Sun, X } from 'lucide-react';
import type { RefObject } from 'react';
import type { ResolvedTheme } from '../hooks/useTheme';
import type { Translations } from '../i18n/translations';
import type { AtaGroupId, Locale, ScopeFilter } from '../types/ata';

interface HeaderProps {
  t: Translations;
  locale: Locale;
  onToggleLocale: () => void;
  resolvedTheme: ResolvedTheme;
  onToggleTheme: () => void;
  query: string;
  onQueryChange: (val: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  scope: ScopeFilter;
  onScopeChange: (scope: ScopeFilter) => void;
  group: AtaGroupId | 'all';
  onGroupChange: (group: AtaGroupId | 'all') => void;
  favoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  favoritesCount: number;
  militaryExtraCount: number;
  visibleCount: number;
  onOpenCommand: () => void;
}

const pillVariant = cva(
  'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
  {
    variants: {
      active: {
        true: 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]',
        false: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover-surface',
      },
    },
  }
);

const GROUPS: Array<AtaGroupId | 'all'> = [
  'all',
  'general',
  'airframe',
  'structures',
  'propeller-rotor',
  'powerplant',
  'tactical',
];

export function Header({
  t,
  locale,
  onToggleLocale,
  resolvedTheme,
  onToggleTheme,
  query,
  onQueryChange,
  searchInputRef,
  scope,
  onScopeChange,
  group,
  onGroupChange,
  favoritesOnly,
  onToggleFavoritesOnly,
  favoritesCount,
  militaryExtraCount,
  visibleCount,
  onOpenCommand,
}: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <a
        href="#main-content"
        className="visually-hidden fixed top-2 left-2 z-50 rounded-md bg-[var(--accent-primary)] px-3 py-2 text-sm font-medium text-[var(--accent-primary-ink)] shadow-md"
      >
        {t.skipToContent}
      </a>

      <div className="mx-auto max-w-6xl px-3 sm:px-6">
        {/* Top row: brand, search, utilities */}
        <div className="flex flex-wrap items-center gap-2.5 py-2.5 sm:flex-nowrap sm:gap-3">
          <div className="flex shrink-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent-primary)]"
            >
              <Plane className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <h1 className="text-sm font-semibold tracking-tight text-[var(--ink-primary)] sm:text-base">
                <span className="font-mono text-[var(--accent-primary)]">ATA</span> Lookup
              </h1>
              <p className="font-mono text-[11px] text-[var(--ink-muted)]">{t.brandSubtitle}</p>
            </div>
          </div>

          {/* Utilities on mobile sit on row 1 right; on sm+ sit on far right */}
          <div className="ml-auto flex items-center gap-1.5 sm:order-3 sm:ml-0">
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label={t.openCommandPalette}
              title={t.openCommandPalette}
              className="hover-surface hidden h-10 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] sm:inline-flex"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <kbd className="font-mono text-[11px] text-[var(--ink-muted)]">K</kbd>
            </button>

            <button
              type="button"
              onClick={onToggleLocale}
              aria-label={t.switchLanguageLabel}
              title={t.switchLanguageLabel}
              className="hover-surface inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs font-semibold text-[var(--ink-primary)]"
            >
              <Languages className="h-3.5 w-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
              <span>{locale.toUpperCase()}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={resolvedTheme === 'dark' ? t.toggleThemeToLight : t.toggleThemeToDark}
              title={resolvedTheme === 'dark' ? t.toggleThemeToLight : t.toggleThemeToDark}
              className="hover-surface inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--accent-amber)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--ink-secondary)]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Search bar */}
          <search className="relative w-full sm:order-2 sm:flex-1">
            <label htmlFor="ata-search-input" className="visually-hidden">
              {t.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="ata-search-input"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] pr-16 pl-9 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] sm:text-sm"
            />
            <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label={t.clearSearch}
                  className="hover-surface inline-flex h-7 w-7 items-center justify-center rounded text-[var(--ink-secondary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink-muted)] md:inline-block"
                >
                  /
                </kbd>
              )}
            </div>
          </search>
        </div>

        {/* Filter bar: Scope + Saved + Zone chips */}
        <div className="flex items-center gap-2 border-t border-[var(--border-subtle)] py-2">
          <div className="chip-scroller flex flex-1 items-center gap-1.5 overflow-x-auto pr-2">
            {/* Scope Segmented Control */}
            <div
              role="group"
              aria-label={t.scopeLabel}
              className="inline-flex shrink-0 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5"
            >
              {(['civil', 'all', 'military'] as ScopeFilter[]).map((item) => {
                const isActive = scope === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onScopeChange(item)}
                    className={clsx(
                      'inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                      isActive
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    <span>{t.scopeOptions[item]}</span>
                    {item === 'military' && scope === 'civil' && militaryExtraCount > 0 && (
                      <span className="font-mono text-[10px] text-[var(--accent-amber)]">
                        {t.militaryBadgeCount(militaryExtraCount)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Saved Toggle */}
            <button
              type="button"
              aria-pressed={favoritesOnly}
              onClick={onToggleFavoritesOnly}
              className={pillVariant({ active: favoritesOnly })}
            >
              <Star
                className={clsx(
                  'h-3.5 w-3.5',
                  favoritesOnly
                    ? 'fill-[var(--accent-amber)] text-[var(--accent-amber)]'
                    : 'text-[var(--ink-muted)]'
                )}
                aria-hidden="true"
              />
              <span>{t.savedFilter}</span>
              {favoritesCount > 0 && (
                <span className="font-mono text-[11px] tabular-nums opacity-80">{favoritesCount}</span>
              )}
            </button>

            <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border-subtle)]" />

            {/* Zone Quick Filters */}
            {GROUPS.map((g) => {
              const isActive = group === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={isActive}
                  title={g === 'all' ? t.allZones : `${t.groupShortRanges[g]} · ${t.groupNames[g]}`}
                  onClick={() => onGroupChange(g)}
                  className={pillVariant({ active: isActive })}
                >
                  {g === 'all' ? (
                    <span>{t.allZones}</span>
                  ) : (
                    <span className="font-mono text-[11px] tabular-nums">
                      {t.groupShortRanges[g]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="hidden shrink-0 font-mono text-xs tabular-nums text-[var(--ink-muted)] sm:block"
          >
            {t.chaptersShown(visibleCount)}
          </div>
        </div>
      </div>
    </header>
  );
}
