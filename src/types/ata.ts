export type AtaGroupId =
  | 'general'
  | 'airframe'
  | 'structures'
  | 'propeller-rotor'
  | 'powerplant'
  | 'tactical';

export type ChapterScope = 'civil' | 'military' | 'mixed';
export type ScopeFilter = 'civil' | 'all' | 'military';
export type Locale = 'tr' | 'en';

export interface SubsystemEntry {
  code: string;
  subCode: string;
  title: string;
  definition: string;
}

export interface ChapterVariant {
  id: string;
  label: string;
  title: string;
  definition: string;
  scope: 'civil' | 'military';
  subsystems: SubsystemEntry[];
}

export interface AtaChapter {
  code: string;
  numericCode: number;
  group: AtaGroupId;
  sourceChapter: '8.2.1' | '8.2.5';
  scope: ChapterScope;
  variants: ChapterVariant[];
}

export interface S1000dDataset {
  metadata: {
    source: string;
    releaseDate: string;
    sourceChapters: string[];
    chapterCount: number;
    variantCount: number;
    subsystemCount: number;
  };
  chapters: AtaChapter[];
}
