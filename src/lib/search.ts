import { TR_CHAPTER_META } from '../data/trKeywords';
import type {
  AtaChapter,
  AtaGroupId,
  ChapterVariant,
  ScopeFilter,
  SubsystemEntry,
} from '../types/ata';

export interface SearchFilterOptions {
  query: string;
  scope: ScopeFilter;
  group: AtaGroupId | 'all';
  favoritesOnly: boolean;
  favorites: string[];
}

export interface FilteredChapterResult {
  chapter: AtaChapter;
  visibleVariants: ChapterVariant[];
  matchedSubsystemCodes: Record<string, string[]>;
  hasSubsystemMatch: boolean;
  preferredVariantId: string;
  score: number;
}

const TURKISH_CHAR_MAP: Record<string, string> = {
  İ: 'i',
  I: 'i',
  ı: 'i',
  Ğ: 'g',
  ğ: 'g',
  Ş: 's',
  ş: 's',
  Ü: 'u',
  ü: 'u',
  Ö: 'o',
  ö: 'o',
  Ç: 'c',
  ç: 'c',
};

export function normalizeSearchText(input: string): string {
  const replaced = input.replace(/[İIıĞğŞşÜüÖöÇç]/g, (ch) => TURKISH_CHAR_MAP[ch] ?? ch);
  return replaced
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getScopedVariants(chapter: AtaChapter, scope: ScopeFilter): ChapterVariant[] {
  if (scope === 'all') return chapter.variants;
  return chapter.variants.filter((v) => v.scope === scope);
}

function parseCodeQuery(rawNormalized: string): {
  strippedAta: string;
  compactDigits: string;
  dashedForm: string | null;
} {
  const strippedAta = rawNormalized.replace(/^ata[\s-]*/i, '').trim();
  const compactDigits = strippedAta.replace(/[^0-9]/g, '');
  let dashedForm: string | null = null;
  if (/^\d{4}$/.test(compactDigits)) {
    dashedForm = `${compactDigits.slice(0, 2)}-${compactDigits.slice(2, 4)}`;
  }
  return { strippedAta, compactDigits, dashedForm };
}

function scoreSubsystem(
  sub: SubsystemEntry,
  normalizedQuery: string,
  strippedAta: string,
  dashedForm: string | null
): number {
  const normCode = normalizeSearchText(sub.code);
  const compactCode = normCode.replace(/[^0-9]/g, '');
  const normTitle = normalizeSearchText(sub.title);
  const normDef = normalizeSearchText(sub.definition);

  if (normCode === strippedAta || (dashedForm !== null && normCode === dashedForm)) {
    return 950;
  }
  if (normCode.startsWith(strippedAta) && strippedAta.length >= 2) {
    return 820;
  }
  if (dashedForm && compactCode.startsWith(dashedForm.replace('-', ''))) {
    return 800;
  }
  if (normCode.includes(strippedAta) && strippedAta.length >= 2) {
    return 650;
  }
  if (normTitle.includes(normalizedQuery)) {
    return normTitle.startsWith(normalizedQuery) ? 540 : 480;
  }
  if (normDef.includes(normalizedQuery)) {
    return 240;
  }
  return 0;
}

export function filterChapters(
  chapters: AtaChapter[],
  options: SearchFilterOptions
): FilteredChapterResult[] {
  const { query, scope, group, favoritesOnly, favorites } = options;
  const favSet = favoritesOnly ? new Set(favorites) : null;
  const normalizedQuery = normalizeSearchText(query);
  const isQueryEmpty = normalizedQuery.length === 0;
  const { strippedAta, compactDigits, dashedForm } = parseCodeQuery(normalizedQuery);

  const results: FilteredChapterResult[] = [];

  for (const chapter of chapters) {
    if (group !== 'all' && chapter.group !== group) continue;
    if (favSet && !favSet.has(chapter.code)) continue;

    const visibleVariants = getScopedVariants(chapter, scope);
    if (visibleVariants.length === 0) continue;

    if (isQueryEmpty) {
      results.push({
        chapter,
        visibleVariants,
        matchedSubsystemCodes: {},
        hasSubsystemMatch: false,
        preferredVariantId: visibleVariants[0].id,
        score: 0,
      });
      continue;
    }

    const trMeta = TR_CHAPTER_META[chapter.code];
    const normTrTitle = trMeta ? normalizeSearchText(trMeta.trTitle) : '';
    const normKeywords = trMeta ? trMeta.keywords.map(normalizeSearchText) : [];

    // Chapter-level base score
    let chapterBaseScore = 0;
    if (chapter.code === strippedAta) {
      chapterBaseScore = 1000;
    } else if (dashedForm && dashedForm.startsWith(`${chapter.code}-`)) {
      chapterBaseScore = 500;
    } else if (
      compactDigits.length >= 1 &&
      strippedAta === compactDigits &&
      chapter.code.startsWith(compactDigits)
    ) {
      chapterBaseScore = 600;
    } else if (normTrTitle && normTrTitle.includes(normalizedQuery)) {
      chapterBaseScore = normTrTitle.startsWith(normalizedQuery) ? 560 : 490;
    } else if (normKeywords.some((kw) => kw.includes(normalizedQuery))) {
      const exactKw = normKeywords.some((kw) => kw === normalizedQuery);
      chapterBaseScore = exactKw ? 580 : 430;
    }

    let bestVariantScore = 0;
    let preferredVariantId = visibleVariants[0].id;
    let hasSubsystemMatch = false;
    const matchedSubsystemCodes: Record<string, string[]> = {};

    for (const variant of visibleVariants) {
      let variantScore = chapterBaseScore;
      const normTitle = normalizeSearchText(variant.title);
      const normDef = normalizeSearchText(variant.definition);

      if (normTitle.includes(normalizedQuery)) {
        const titleScore = normTitle.startsWith(normalizedQuery) ? 620 : 520;
        variantScore = Math.max(variantScore, titleScore);
      }
      if (normDef.includes(normalizedQuery)) {
        variantScore = Math.max(variantScore, 260);
      }

      const subMatches: string[] = [];
      let topSubScore = 0;
      for (const sub of variant.subsystems) {
        const sScore = scoreSubsystem(sub, normalizedQuery, strippedAta, dashedForm);
        if (sScore > 0) {
          subMatches.push(sub.code);
          topSubScore = Math.max(topSubScore, sScore);
        }
      }

      if (subMatches.length > 0) {
        matchedSubsystemCodes[variant.id] = subMatches;
        hasSubsystemMatch = true;
        variantScore = Math.max(variantScore, topSubScore);
      }

      if (variantScore > bestVariantScore) {
        bestVariantScore = variantScore;
        preferredVariantId = variant.id;
      }
    }

    if (bestVariantScore > 0) {
      results.push({
        chapter,
        visibleVariants,
        matchedSubsystemCodes,
        hasSubsystemMatch,
        preferredVariantId,
        score: bestVariantScore,
      });
    }
  }

  if (!isQueryEmpty) {
    results.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.chapter.numericCode - b.chapter.numericCode;
    });
  }

  return results;
}

export function countMilitaryMatches(
  chapters: AtaChapter[],
  query: string,
  group: AtaGroupId | 'all' = 'all'
): number {
  if (!query.trim()) return 0;
  return filterChapters(chapters, {
    query,
    scope: 'military',
    group,
    favoritesOnly: false,
    favorites: [],
  }).length;
}
