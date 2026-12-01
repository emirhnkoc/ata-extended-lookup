import type { AtaGroupId, Locale, ScopeFilter } from '../types/ata';

export interface Translations {
  skipToContent: string;
  brandTitle: string;
  brandSubtitle: string;
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  commandPaletteHint: string;
  openCommandPalette: string;
  toggleThemeToLight: string;
  toggleThemeToDark: string;
  switchLanguageLabel: string;
  scopeLabel: string;
  scopeOptions: Record<ScopeFilter, string>;
  militaryBadgeCount: (n: number) => string;
  savedFilter: string;
  allZones: string;
  groupNames: Record<AtaGroupId, string>;
  groupShortRanges: Record<AtaGroupId, string>;
  chaptersShown: (count: number) => string;
  subsystemsCount: (count: number) => string;
  noSubsystems: string;
  variantsCount: (count: number) => string;
  militaryTag: string;
  copyChapter: string;
  copySubsystem: string;
  copyCodeTitle: string;
  copyDefinition: string;
  copiedToast: (label: string) => string;
  copyFailedToast: string;
  openDetails: string;
  closeDetails: string;
  showSubsystems: (count: number) => string;
  hideSubsystems: (count: number) => string;
  filterSubsystemsPlaceholder: string;
  definitionHeading: string;
  subsystemsHeading: string;
  sourceLabel: string;
  addFavorite: string;
  removeFavorite: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyMilitaryHint: (count: number) => string;
  switchToAllScope: string;
  resetFilters: string;
  scrubberLabel: string;
  commandEmpty: string;
  commandPlaceholder: string;
  commandActionsGroup: string;
  commandChaptersGroup: string;
  commandSubsystemsGroup: string;
  footerAuthor: string;
  footerRole: string;
  footerSource: string;
  githubLabel: string;
}

export const translations: Record<Locale, Translations> = {
  en: {
    skipToContent: 'Skip to ATA chapters',
    brandTitle: 'ATA Lookup',
    brandSubtitle: 'S1000D Issue 7',
    searchPlaceholder: 'Search ATA code, system, or Turkish term (e.g. 32, landing gear, yakıt)…',
    searchLabel: 'Search ATA chapters and subsystems',
    clearSearch: 'Clear search',
    commandPaletteHint: 'Command menu',
    openCommandPalette: 'Open quick command palette (Ctrl+K)',
    toggleThemeToLight: 'Switch to daylight hangar theme',
    toggleThemeToDark: 'Switch to night apron dark theme',
    switchLanguageLabel: 'Switch language to Turkish',
    scopeLabel: 'System scope',
    scopeOptions: {
      civil: 'Civil',
      all: 'All',
      military: 'Military',
    },
    militaryBadgeCount: (n) => `+${n}`,
    savedFilter: 'Saved',
    allZones: 'All zones',
    groupNames: {
      general: 'Aircraft General',
      airframe: 'Airframe Systems',
      structures: 'Structures',
      'propeller-rotor': 'Propeller & Rotor',
      powerplant: 'Power Plant & Propulsion',
      tactical: 'Wiring, Special & Tactical',
    },
    groupShortRanges: {
      general: '00–18',
      airframe: '20–49',
      structures: '50–57',
      'propeller-rotor': '60–68',
      powerplant: '70–87',
      tactical: '90–99',
    },
    chaptersShown: (count) => `${count} ${count === 1 ? 'chapter' : 'chapters'}`,
    subsystemsCount: (count) => `${count} ${count === 1 ? 'subsystem' : 'subsystems'}`,
    noSubsystems: 'System-level only',
    variantsCount: (count) => `${count} variants`,
    militaryTag: 'Military / Tactical',
    copyChapter: 'Copy ATA code and title',
    copySubsystem: 'Copy subsystem code and title',
    copyCodeTitle: 'Copy code & title',
    copyDefinition: 'Copy full definition',
    copiedToast: (label) => `Copied ${label}`,
    copyFailedToast: 'Could not copy to clipboard',
    openDetails: 'Details',
    closeDetails: 'Close drawer',
    showSubsystems: (count) => `Subsystems (${count})`,
    hideSubsystems: (count) => `Hide subsystems (${count})`,
    filterSubsystemsPlaceholder: 'Filter subsystems in this chapter…',
    definitionHeading: 'System definition',
    subsystemsHeading: 'Subsystems',
    sourceLabel: 'S1000D Chap',
    addFavorite: 'Save chapter',
    removeFavorite: 'Remove saved chapter',
    emptyTitle: 'No matching ATA chapters',
    emptyDescription: 'Try another code (such as 28, 32-40), English title, or Turkish maintenance term.',
    emptyMilitaryHint: (count) =>
      `${count} matching ${count === 1 ? 'chapter exists' : 'chapters exist'} under Military / Tactical systems.`,
    switchToAllScope: 'Show all systems',
    resetFilters: 'Reset filters',
    scrubberLabel: 'Quick ATA chapter index scrubber',
    commandEmpty: 'No chapters or subsystems match that query.',
    commandPlaceholder: 'Jump to ATA code, subsystem, or action…',
    commandActionsGroup: 'Actions',
    commandChaptersGroup: 'ATA Chapters',
    commandSubsystemsGroup: 'Subsystems',
    footerAuthor: 'Emirhan Koç',
    footerRole: 'Aircraft Maintenance Student',
    footerSource: 'Data: S1000D Issue 7 (2026-07-16) · Chap 8.2.1 & 8.2.5',
    githubLabel: 'View source on GitHub',
  },
  tr: {
    skipToContent: 'ATA bölümlerine atla',
    brandTitle: 'ATA Lookup',
    brandSubtitle: 'S1000D Issue 7',
    searchPlaceholder: 'ATA kodu, sistem veya Türkçe terim ara (ör. 32, iniş takımı, fuel)…',
    searchLabel: 'ATA chapter ve alt sistemlerde ara',
    clearSearch: 'Aramayı temizle',
    commandPaletteHint: 'Komut menüsü',
    openCommandPalette: 'Hızlı komut menüsünü aç (Ctrl+K)',
    toggleThemeToLight: 'Gündüz hangar temasına geç',
    toggleThemeToDark: 'Gece apron koyu temasına geç',
    switchLanguageLabel: 'Arayüzü İngilizce yap',
    scopeLabel: 'Sistem kapsamı',
    scopeOptions: {
      civil: 'Sivil',
      all: 'Tümü',
      military: 'Askeri',
    },
    militaryBadgeCount: (n) => `+${n}`,
    savedFilter: 'Kayıtlı',
    allZones: 'Tüm bölgeler',
    groupNames: {
      general: 'Uçak Genel',
      airframe: 'Gövde Sistemleri',
      structures: 'Yapısal Elemanlar',
      'propeller-rotor': 'Pervane ve Rotor',
      powerplant: 'Güç Grubu ve İtki',
      tactical: 'Kablolama, Özel ve Taktik',
    },
    groupShortRanges: {
      general: '00–18',
      airframe: '20–49',
      structures: '50–57',
      'propeller-rotor': '60–68',
      powerplant: '70–87',
      tactical: '90–99',
    },
    chaptersShown: (count) => `${count} chapter`,
    subsystemsCount: (count) => `${count} alt sistem`,
    noSubsystems: 'Yalnızca ana sistem',
    variantsCount: (count) => `${count} varyant`,
    militaryTag: 'Askeri / Taktik',
    copyChapter: 'ATA kodu ve başlığı kopyala',
    copySubsystem: 'Alt sistem kodu ve başlığı kopyala',
    copyCodeTitle: 'Kodu ve başlığı kopyala',
    copyDefinition: 'Tam tanımı kopyala',
    copiedToast: (label) => `${label} kopyalandı`,
    copyFailedToast: 'Panoya kopyalanamadı',
    openDetails: 'Detay',
    closeDetails: 'Paneli kapat',
    showSubsystems: (count) => `Alt sistemler (${count})`,
    hideSubsystems: (count) => `Alt sistemleri gizle (${count})`,
    filterSubsystemsPlaceholder: 'Bu chapter içindeki alt sistemleri filtrele…',
    definitionHeading: 'Sistem tanımı (S1000D)',
    subsystemsHeading: 'Alt sistemler',
    sourceLabel: 'S1000D Böl.',
    addFavorite: 'Favorilere ekle',
    removeFavorite: 'Favorilerden çıkar',
    emptyTitle: 'Eşleşen ATA chapter bulunamadı',
    emptyDescription: 'Başka bir kod (ör. 28, 32-40), İngilizce başlık veya Türkçe bakım terimi deneyin.',
    emptyMilitaryHint: (count) =>
      `Askeri / Taktik sistemler kapsamında ${count} eşleşen chapter bulunuyor.`,
    switchToAllScope: 'Tüm sistemleri göster',
    resetFilters: 'Filtreleri sıfırla',
    scrubberLabel: 'Hızlı ATA chapter dizin kaydırıcısı',
    commandEmpty: 'Eşleşen chapter veya alt sistem yok.',
    commandPlaceholder: 'ATA kodu, alt sistem veya eylem ara…',
    commandActionsGroup: 'Eylemler',
    commandChaptersGroup: 'ATA Chapter’lar',
    commandSubsystemsGroup: 'Alt Sistemler',
    footerAuthor: 'Emirhan Koç',
    footerRole: 'Aircraft Maintenance Student',
    footerSource: 'Veri: S1000D Issue 7 (2026-07-16) · Chap 8.2.1 & 8.2.5',
    githubLabel: 'GitHub deposunu aç',
  },
};
