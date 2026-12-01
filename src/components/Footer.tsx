import { ExternalLink } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface FooterProps {
  t: Translations;
  chapterCount: number;
  subsystemCount: number;
}

export function Footer({ t, chapterCount, subsystemCount }: FooterProps) {
  return (
    <footer
      className="mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-6 pr-10 sm:pr-12"
      style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-3 text-xs text-[var(--ink-secondary)] sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-1">
          <p className="font-medium text-[var(--ink-primary)]">
            {t.footerAuthor} <span className="mx-1.5 text-[var(--border-strong)]">|</span>{' '}
            <span className="text-[var(--ink-secondary)]">{t.footerRole}</span>
          </p>
          <p className="font-mono text-[11px] text-[var(--ink-muted)]">
            {t.footerSource} · {chapterCount} ch / {subsystemCount} subs
          </p>
        </div>

        <a
          href="https://github.com/emirhnkoc/ata-extended-lookup"
          target="_blank"
          rel="noopener noreferrer"
          className="hover-surface inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 font-medium text-[var(--ink-primary)]"
        >
          <span>GitHub</span>
          <ExternalLink className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
