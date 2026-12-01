import { normalizeSearchText } from '../lib/search';

interface HighlightTextProps {
  text: string;
  query: string;
}

export function HighlightText({ text, query }: HighlightTextProps) {
  const normQuery = normalizeSearchText(query);
  if (!normQuery || !text) {
    return <>{text}</>;
  }

  // Build normalized string with index mapping back to original characters
  const origChars = Array.from(text);
  let normStr = '';
  const mapToOrig: number[] = [];

  for (let i = 0; i < origChars.length; i += 1) {
    const folded = normalizeSearchText(origChars[i]);
    for (let j = 0; j < folded.length; j += 1) {
      normStr += folded[j];
      mapToOrig.push(i);
    }
  }

  const idx = normStr.indexOf(normQuery);
  if (idx === -1) {
    return <>{text}</>;
  }

  const startOrig = mapToOrig[idx] ?? 0;
  const endNorm = idx + normQuery.length - 1;
  const endOrig = (mapToOrig[endNorm] ?? startOrig) + 1;

  const before = origChars.slice(0, startOrig).join('');
  const match = origChars.slice(startOrig, endOrig).join('');
  const after = origChars.slice(endOrig).join('');

  return (
    <>
      {before}
      <mark className="rounded-xs bg-[var(--accent-amber-soft)] px-0.5 text-[var(--ink-primary)]">
        {match}
      </mark>
      {after}
    </>
  );
}
