import { ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { ChapterDrawer } from './components/ChapterDrawer';
import { ChapterRow } from './components/ChapterRow';
import { ChapterScrubber, type ScrubberItem } from './components/ChapterScrubber';
import { CommandSearch } from './components/CommandSearch';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import rawDataset from './data/s1000d-sns.json';
import { useFavorites } from './hooks/useFavorites';
import { useLocale } from './hooks/useLocale';
import { useTheme } from './hooks/useTheme';
import { translations } from './i18n/translations';
import { copyToClipboard } from './lib/clipboard';
import { countMilitaryMatches, filterChapters, getScopedVariants } from './lib/search';
import type { AtaChapter, AtaGroupId, S1000dDataset, ScopeFilter } from './types/ata';

const dataset = rawDataset as S1000dDataset;
const GROUP_ORDER: AtaGroupId[] = [
  'general',
  'airframe',
  'structures',
  'propeller-rotor',
  'powerplant',
  'tactical',
];

export default function App() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { locale, toggleLocale } = useLocale();
  const { favorites, toggleFavorite } = useFavorites();
  const t = translations[locale];

  // Default scope: civil (per user requirement)
  const [scope, setScope] = useState<ScopeFilter>('civil');
  const [group, setGroup] = useState<AtaGroupId | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [commandOpen, setCommandOpen] = useState(false);
  const [drawerTarget, setDrawerTarget] = useState<{
    chapter: AtaChapter;
    variantId: string;
  } | null>(null);
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [headerHeight, setHeaderHeight] = useState(112);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const headerWrapperRef = useRef<HTMLDivElement | null>(null);

  const militaryExtraCount = useMemo(
    () => dataset.chapters.filter((ch) => ch.scope === 'military' || ch.scope === 'mixed').length,
    []
  );

  const filteredResults = useMemo(
    () =>
      filterChapters(dataset.chapters, {
        query,
        scope,
        group,
        favoritesOnly,
        favorites,
      }),
    [query, scope, group, favoritesOnly, favorites]
  );

  const hiddenMilitaryMatches = useMemo(() => {
    if (scope !== 'civil' || !query.trim() || filteredResults.length > 0) return 0;
    return countMilitaryMatches(dataset.chapters, query, group);
  }, [scope, query, group, filteredResults.length]);

  const groupedResults = useMemo(() => {
    if (query.trim()) return null;
    const buckets = new Map<AtaGroupId, typeof filteredResults>();
    for (const g of GROUP_ORDER) buckets.set(g, []);
    for (const item of filteredResults) {
      buckets.get(item.chapter.group)?.push(item);
    }
    return GROUP_ORDER.map((g) => ({
      group: g,
      items: buckets.get(g) ?? [],
    })).filter((entry) => entry.items.length > 0);
  }, [filteredResults, query]);

  const scrubberItems: ScrubberItem[] = useMemo(
    () =>
      filteredResults.map((r) => ({
        chapter: r.chapter,
        primaryVariant: r.visibleVariants[0],
      })),
    [filteredResults]
  );

  // Measure sticky header height accurately for scrubber offset and scroll-margin
  useEffect(() => {
    const el = headerWrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setHeaderHeight(Math.round(el.getBoundingClientRect().height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll spy via IntersectionObserver for normal page scrolling
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-ata-chapter]'));
    if (nodes.length === 0) return;

    const visibleSet = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const code = entry.target.getAttribute('data-ata-chapter');
          if (!code) continue;
          if (entry.isIntersecting) visibleSet.add(code);
          else visibleSet.delete(code);
        }
        if (visibleSet.size > 0) {
          const sorted = Array.from(visibleSet).sort((a, b) => Number(a) - Number(b));
          setActiveCode(sorted[0]);
        }
      },
      {
        rootMargin: `-${headerHeight + 8}px 0px -65% 0px`,
        threshold: 0,
      }
    );

    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [filteredResults, headerHeight]);

  // Keyboard shortcuts: '/' focuses search, Cmd/Ctrl+K opens command palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (
        e.key === '/' &&
        !commandOpen &&
        !drawerTarget &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, drawerTarget]);

  const scrollToChapter = useCallback((code: string, behavior: ScrollBehavior) => {
    setActiveCode(code);
    const el = document.getElementById(`ata-${code}`);
    if (!el) return;
    el.scrollIntoView({ behavior, block: 'start' });
  }, []);

  const handleCopy = useCallback(
    async (text: string, label: string, flashEl?: HTMLElement | null) => {
      const ok = await copyToClipboard(text);
      if (!ok) {
        toast.error(t.copyFailedToast);
        return;
      }
      if (flashEl) {
        flashEl.classList.remove('copy-flash');
        void flashEl.offsetWidth;
        flashEl.classList.add('copy-flash');
      }
      toast.success(t.copiedToast(label));
    },
    [t]
  );

  const handleOpenDrawer = useCallback((chapter: AtaChapter, variantId: string) => {
    setDrawerTarget({ chapter, variantId });
  }, []);

  const drawerVisibleVariants = useMemo(() => {
    if (!drawerTarget) return [];
    return getScopedVariants(drawerTarget.chapter, scope);
  }, [drawerTarget, scope]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div ref={headerWrapperRef}>
        <Header
          t={t}
          locale={locale}
          onToggleLocale={toggleLocale}
          resolvedTheme={resolvedTheme}
          onToggleTheme={toggleTheme}
          query={query}
          onQueryChange={setQuery}
          searchInputRef={searchInputRef}
          scope={scope}
          onScopeChange={setScope}
          group={group}
          onGroupChange={setGroup}
          favoritesOnly={favoritesOnly}
          onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
          favoritesCount={favorites.length}
          militaryExtraCount={militaryExtraCount}
          visibleCount={filteredResults.length}
          onOpenCommand={() => setCommandOpen(true)}
        />
      </div>

      {/* Right-Edge Gallery-Style ATA Scrubber */}
      <ChapterScrubber
        items={scrubberItems}
        activeCode={activeCode}
        onSelectChapter={scrollToChapter}
        t={t}
        locale={locale}
        headerOffset={headerHeight}
      />

      {/* Main Content Ledger */}
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 pr-10 focus:outline-none sm:px-6 sm:pr-12"
      >
        {filteredResults.length === 0 ? (
          <div className="mx-auto mt-8 max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center">
            <ShieldAlert
              className="mx-auto h-8 w-8 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-[var(--ink-primary)]">
              {t.emptyTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">{t.emptyDescription}</p>

            {hiddenMilitaryMatches > 0 && (
              <div className="mt-4 rounded-lg border border-[var(--accent-amber)]/30 bg-[var(--accent-amber-soft)] p-3 text-xs font-medium text-[var(--accent-amber)]">
                {t.emptyMilitaryHint(hiddenMilitaryMatches)}
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {hiddenMilitaryMatches > 0 && (
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className="inline-flex h-9 items-center rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-primary-ink)]"
                >
                  {t.switchToAllScope}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setGroup('all');
                  setFavoritesOnly(false);
                }}
                className="hover-surface inline-flex h-9 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-xs font-medium text-[var(--ink-primary)]"
              >
                {t.resetFilters}
              </button>
            </div>
          </div>
        ) : groupedResults ? (
          <div className="space-y-6">
            {groupedResults.map(({ group: gId, items }) => (
              <section key={gId} aria-labelledby={`group-heading-${gId}`}>
                <div className="mb-2 flex items-baseline justify-between px-1">
                  <h2
                    id={`group-heading-${gId}`}
                    className="text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    {t.groupNames[gId]}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                    {t.groupShortRanges[gId]} · {items.length}
                  </span>
                </div>
                <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xs">
                  {items.map((res) => (
                    <ChapterRow
                      key={res.chapter.code}
                      result={res}
                      query={query}
                      locale={locale}
                      t={t}
                      isFavorite={favorites.includes(res.chapter.code)}
                      onToggleFavorite={toggleFavorite}
                      onCopy={handleCopy}
                      onOpenDrawer={handleOpenDrawer}
                      headerOffset={headerHeight}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xs">
            {filteredResults.map((res) => (
              <ChapterRow
                key={res.chapter.code}
                result={res}
                query={query}
                locale={locale}
                t={t}
                isFavorite={favorites.includes(res.chapter.code)}
                onToggleFavorite={toggleFavorite}
                onCopy={handleCopy}
                onOpenDrawer={handleOpenDrawer}
                headerOffset={headerHeight}
              />
            ))}
          </div>
        )}
      </main>

      <Footer
        t={t}
        chapterCount={dataset.metadata.chapterCount}
        subsystemCount={dataset.metadata.subsystemCount}
      />

      <ChapterDrawer
        chapter={drawerTarget?.chapter ?? null}
        initialVariantId={drawerTarget?.variantId ?? null}
        visibleVariants={drawerVisibleVariants}
        onClose={() => setDrawerTarget(null)}
        locale={locale}
        t={t}
        isFavorite={drawerTarget ? favorites.includes(drawerTarget.chapter.code) : false}
        onToggleFavorite={toggleFavorite}
        onCopy={handleCopy}
      />

      <CommandSearch
        open={commandOpen}
        onOpenChange={setCommandOpen}
        chapters={dataset.chapters}
        scope={scope}
        onScopeChange={setScope}
        locale={locale}
        onToggleLocale={toggleLocale}
        resolvedTheme={resolvedTheme}
        onToggleTheme={toggleTheme}
        t={t}
        onSelectChapter={(ch, variantId) => {
          setDrawerTarget({ chapter: ch, variantId });
          scrollToChapter(ch.code, 'smooth');
        }}
      />

      <Toaster
        theme={resolvedTheme}
        position="bottom-center"
        toastOptions={{
          duration: 1800,
          className: 'font-sans text-xs',
        }}
      />
    </div>
  );
}
