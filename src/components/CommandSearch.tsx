import { Dialog } from '@base-ui/react/dialog';
import { Command } from 'cmdk';
import { Languages, Moon, Search, Shield, Sun } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TR_CHAPTER_META } from '../data/trKeywords';
import type { ResolvedTheme } from '../hooks/useTheme';
import type { Translations } from '../i18n/translations';
import { getScopedVariants, normalizeSearchText } from '../lib/search';
import type { AtaChapter, Locale, ScopeFilter } from '../types/ata';

interface CommandSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapters: AtaChapter[];
  scope: ScopeFilter;
  onScopeChange: (scope: ScopeFilter) => void;
  locale: Locale;
  onToggleLocale: () => void;
  resolvedTheme: ResolvedTheme;
  onToggleTheme: () => void;
  t: Translations;
  onSelectChapter: (chapter: AtaChapter, variantId: string) => void;
}

export function CommandSearch({
  open,
  onOpenChange,
  chapters,
  scope,
  onScopeChange,
  locale,
  onToggleLocale,
  resolvedTheme,
  onToggleTheme,
  t,
  onSelectChapter,
}: CommandSearchProps) {
  const [searchValue, setSearchValue] = useState('');

  const searchableChapters = useMemo(() => {
    const q = normalizeSearchText(searchValue);
    return chapters
      .map((ch) => {
        const variants = getScopedVariants(ch, scope);
        if (variants.length === 0) return null;
        const primary = variants[0];
        const trMeta = TR_CHAPTER_META[ch.code];
        const searchBlob = normalizeSearchText(
          [
            ch.code,
            ...variants.map((v) => `${v.title} ${v.definition}`),
            trMeta ? `${trMeta.trTitle} ${trMeta.keywords.join(' ')}` : '',
          ].join(' ')
        );
        if (q && !searchBlob.includes(q)) return null;
        return { ch, primary, trMeta };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 35);
  }, [chapters, scope, searchValue]);

  const searchableSubsystems = useMemo(() => {
    const q = normalizeSearchText(searchValue);
    if (q.length < 2) return [];
    const hits: Array<{ ch: AtaChapter; variantId: string; code: string; title: string }> = [];
    for (const ch of chapters) {
      const variants = getScopedVariants(ch, scope);
      for (const v of variants) {
        for (const s of v.subsystems) {
          const blob = normalizeSearchText(`${s.code} ${s.title}`);
          if (blob.includes(q)) {
            hits.push({ ch, variantId: v.id, code: s.code, title: s.title });
            if (hits.length >= 16) return hits;
          }
        }
      }
    }
    return hits;
  }, [chapters, scope, searchValue]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) setSearchValue('');
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs" />
        <Dialog.Popup
          aria-describedby={undefined}
          className="fixed top-[12vh] left-1/2 z-50 w-[min(92vw,38rem)] -translate-x-1/2 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        >
          <Dialog.Title className="visually-hidden">{t.commandPaletteHint}</Dialog.Title>

          <Command shouldFilter={false} className="flex flex-col">
            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
              <Command.Input
                autoFocus
                value={searchValue}
                onValueChange={setSearchValue}
                placeholder={t.commandPlaceholder}
                className="h-12 w-full bg-transparent text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none sm:text-sm"
              />
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                ESC
              </kbd>
            </div>

            <Command.List className="custom-scroller max-h-[58vh] overflow-y-auto overscroll-contain p-2">
              {searchableChapters.length === 0 && searchableSubsystems.length === 0 && (
                <div className="px-3 py-8 text-center text-xs text-[var(--ink-muted)]">
                  {t.commandEmpty}
                </div>
              )}

              {searchableChapters.length > 0 && (
                <Command.Group
                  heading={t.commandChaptersGroup}
                  className="px-1 py-1 text-[11px] font-semibold text-[var(--ink-muted)]"
                >
                  {searchableChapters.map(({ ch, primary, trMeta }) => (
                    <Command.Item
                      key={ch.code}
                      value={`ch-${ch.code}`}
                      onSelect={() => {
                        onOpenChange(false);
                        onSelectChapter(ch, primary.id);
                      }}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--accent-primary-soft)] aria-selected:text-[var(--accent-primary)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="w-7 shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--accent-primary)]">
                          {ch.code}
                        </span>
                        <div className="min-w-0">
                          <p lang={locale === 'tr' ? 'en' : undefined} className="truncate font-medium">
                            {primary.title}
                          </p>
                          {locale === 'tr' && trMeta && (
                            <p className="truncate text-[11px] text-[var(--ink-secondary)]">
                              {trMeta.trTitle}
                            </p>
                          )}
                        </div>
                      </div>
                      {primary.scope === 'military' && (
                        <Shield className="h-3.5 w-3.5 shrink-0 text-[var(--accent-amber)]" aria-hidden="true" />
                      )}
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              {searchableSubsystems.length > 0 && (
                <Command.Group
                  heading={t.commandSubsystemsGroup}
                  className="mt-1 px-1 py-1 text-[11px] font-semibold text-[var(--ink-muted)]"
                >
                  {searchableSubsystems.map((sub) => (
                    <Command.Item
                      key={`${sub.variantId}-${sub.code}`}
                      value={`sub-${sub.variantId}-${sub.code}`}
                      onSelect={() => {
                        onOpenChange(false);
                        onSelectChapter(sub.ch, sub.variantId);
                      }}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--accent-primary-soft)]"
                    >
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--accent-primary)]">
                        {sub.code}
                      </span>
                      <span lang={locale === 'tr' ? 'en' : undefined} className="truncate">
                        {sub.title}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              <Command.Group
                heading={t.commandActionsGroup}
                className="mt-1 border-t border-[var(--border-subtle)] px-1 pt-2 text-[11px] font-semibold text-[var(--ink-muted)]"
              >
                <Command.Item
                  value="action-theme"
                  onSelect={() => {
                    onToggleTheme();
                    onOpenChange(false);
                  }}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--accent-primary-soft)]"
                >
                  {resolvedTheme === 'dark' ? (
                    <Sun className="h-4 w-4 text-[var(--accent-amber)]" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-[var(--ink-secondary)]" aria-hidden="true" />
                  )}
                  <span>{resolvedTheme === 'dark' ? t.toggleThemeToLight : t.toggleThemeToDark}</span>
                </Command.Item>

                <Command.Item
                  value="action-locale"
                  onSelect={() => {
                    onToggleLocale();
                    onOpenChange(false);
                  }}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--accent-primary-soft)]"
                >
                  <Languages className="h-4 w-4 text-[var(--ink-secondary)]" aria-hidden="true" />
                  <span>{t.switchLanguageLabel}</span>
                </Command.Item>

                {(['civil', 'all', 'military'] as ScopeFilter[]).map((nextScope) => (
                  <Command.Item
                    key={nextScope}
                    value={`action-scope-${nextScope}`}
                    onSelect={() => {
                      onScopeChange(nextScope);
                      onOpenChange(false);
                    }}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--accent-primary-soft)]"
                  >
                    <Shield className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
                    <span>
                      {t.scopeLabel}: {t.scopeOptions[nextScope]}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
