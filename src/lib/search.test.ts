import { describe, expect, it } from 'vitest';
import rawDataset from '../data/s1000d-sns.json';
import { TR_CHAPTER_META } from '../data/trKeywords';
import type { S1000dDataset } from '../types/ata';
import { countMilitaryMatches, filterChapters, normalizeSearchText } from './search';

const dataset = rawDataset as S1000dDataset;
const chapters = dataset.chapters;

describe('S1000D Issue 7 dataset integrity', () => {
  it('contains 89 unique chapters and 94 variants in ascending order', () => {
    expect(chapters).toHaveLength(89);
    const variantCount = chapters.reduce((sum, ch) => sum + ch.variants.length, 0);
    expect(variantCount).toBe(94);

    for (let i = 1; i < chapters.length; i += 1) {
      expect(chapters[i].numericCode).toBeGreaterThan(chapters[i - 1].numericCode);
    }
  });

  it('has Turkish metadata coverage for every extracted chapter', () => {
    for (const ch of chapters) {
      expect(TR_CHAPTER_META[ch.code]).toBeDefined();
      expect(TR_CHAPTER_META[ch.code].trTitle.length).toBeGreaterThan(2);
    }
  });

  it('includes multi-variant chapters 42, 46, and 72 with civil variants first', () => {
    const ch42 = chapters.find((c) => c.code === '42');
    const ch46 = chapters.find((c) => c.code === '46');
    const ch72 = chapters.find((c) => c.code === '72');

    expect(ch42?.variants).toHaveLength(2);
    expect(ch42?.variants[0].scope).toBe('civil');
    expect(ch46?.variants).toHaveLength(2);
    expect(ch46?.variants[0].scope).toBe('civil');
    expect(ch72?.variants).toHaveLength(4);
    expect(ch72?.variants.some((v) => v.title.toLowerCase().includes('electric'))).toBe(true);
  });
});

describe('Turkish normalization and search', () => {
  it('folds Turkish diacritics properly', () => {
    expect(normalizeSearchText('İniş Takımı — AĞIR BAKIM')).toBe('inis takimi — agir bakim');
  });

  it('finds Chapter 32 from Turkish queries with or without diacritics', () => {
    const res1 = filterChapters(chapters, {
      query: 'inis takimi',
      scope: 'civil',
      group: 'all',
      favoritesOnly: false,
      favorites: [],
    });
    expect(res1[0]?.chapter.code).toBe('32');

    const res2 = filterChapters(chapters, {
      query: 'iniş takımı',
      scope: 'civil',
      group: 'all',
      favoritesOnly: false,
      favorites: [],
    });
    expect(res2[0]?.chapter.code).toBe('32');
  });

  it('matches subsystem codes with or without dash', () => {
    const dashed = filterChapters(chapters, {
      query: '32-40',
      scope: 'civil',
      group: 'all',
      favoritesOnly: false,
      favorites: [],
    });
    expect(dashed[0]?.chapter.code).toBe('32');
    expect(dashed[0]?.matchedSubsystemCodes['32-default']).toContain('32-40');

    const compact = filterChapters(chapters, {
      query: '3240',
      scope: 'civil',
      group: 'all',
      favoritesOnly: false,
      favorites: [],
    });
    expect(compact[0]?.chapter.code).toBe('32');
    expect(compact[0]?.matchedSubsystemCodes['32-default']).toContain('32-40');
  });
});

describe('Civil / Military scope filtering', () => {
  it('excludes military-only chapters in civil mode and separates mixed variants', () => {
    const civilAll = filterChapters(chapters, {
      query: '',
      scope: 'civil',
      group: 'all',
      favoritesOnly: false,
      favorites: [],
    });
    expect(civilAll.some((r) => r.chapter.code === '94')).toBe(false);
    expect(civilAll.some((r) => r.chapter.code === '87')).toBe(true);

    const ch42Civil = civilAll.find((r) => r.chapter.code === '42');
    expect(ch42Civil?.visibleVariants).toHaveLength(1);
    expect(ch42Civil?.visibleVariants[0].id).toBe('42-ima');
  });

  it('counts military matches when user searches tactical terms in civil mode', () => {
    const civilEjection = filterChapters(chapters, {
      query: 'ejection seat',
      scope: 'civil',
      group: 'all',
      favoritesOnly: false,
      favorites: [],
    });
    expect(civilEjection).toHaveLength(0);
    expect(countMilitaryMatches(chapters, 'ejection seat')).toBeGreaterThan(0);
  });
});
