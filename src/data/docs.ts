import { Ionicons } from '@expo/vector-icons';
import officialDocsData from './official-docs.json';
import docsMetadata from './official-docs-meta.json';

export type IconName = keyof typeof Ionicons.glyphMap;

export type Block =
  | { t: 'h'; text: string; level?: number }
  | { t: 'p'; text: string }
  | { t: 'list'; items: string[]; ordered?: boolean }
  | { t: 'check'; items: string[] }
  | { t: 'code'; code: string; lang?: string; filename?: string }
  | { t: 'image'; src: string; alt?: string }
  | { t: 'callout'; kind?: 'info' | 'warning' | 'tip'; text: string }
  | { t: 'table'; headers: string[]; rows: string[][] };

export interface DocPage {
  id: string;
  path?: string;
  title: string;
  summary: string;
  icon: IconName;
  sectionId: string;
  sectionTitle: string;
  blocks: Block[];
}

export interface Section {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  pages: DocPage[];
}

export const SECTIONS: Section[] = officialDocsData as unknown as Section[];
export const DOCS_METADATA = docsMetadata;

export const ALL_PAGES: DocPage[] = SECTIONS.flatMap((s) => s.pages);

export const getPage = (id: string): DocPage | undefined => {
  if (id === 'getting-started') {
    return ALL_PAGES.find((p) => p.id === 'first-steps') || ALL_PAGES[0];
  }
  return ALL_PAGES.find((p) => p.id === id);
};

export const getSection = (id: string): Section | undefined =>
  SECTIONS.find((s) => s.id === id);

export const sectionOf = (pageId: string): Section | undefined =>
  SECTIONS.find((s) => s.pages.some((p) => p.id === pageId));

export function findPageByPath(pathOrUrl: string): DocPage | undefined {
  if (!pathOrUrl) return undefined;
  let clean = pathOrUrl.replace(/^https?:\/\/docs\.nestjs\.com/, '').split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) clean = '/' + clean;
  const match = ALL_PAGES.find((p) => p.path === clean || p.id === clean.replace(/^\//, '').replace(/\//g, '-'));
  if (match) return match;
  const pageId = clean.replace(/^\//, '').replace(/\//g, '-');
  return getPage(pageId);
}

export const POPULAR_SEARCHES = [
  'Controllers',
  'Providers',
  'Modules',
  'Middleware',
  'Guards',
  'Pipes',
  'Interceptors',
  'Authentication',
  'Prisma',
  'TypeORM',
  'GraphQL',
  'Microservices',
];

interface SearchIndexItem {
  page: DocPage;
  titleLower: string;
  summaryLower: string;
  sectionLower: string;
  bodyLower: string;
}

let _searchIndex: SearchIndexItem[] | null = null;

function getSearchIndex(): SearchIndexItem[] {
  if (!_searchIndex) {
    _searchIndex = ALL_PAGES.map((p) => {
      const textParts: string[] = [];
      for (const b of p.blocks) {
        if (b.t === 'h' || b.t === 'p' || b.t === 'callout') {
          textParts.push(b.text);
        } else if (b.t === 'list' || b.t === 'check') {
          textParts.push(b.items.join(' '));
        } else if (b.t === 'table') {
          textParts.push(b.headers.join(' '));
          for (const row of b.rows) textParts.push(row.join(' '));
        }
      }
      return {
        page: p,
        titleLower: p.title.toLowerCase(),
        summaryLower: p.summary.toLowerCase(),
        sectionLower: (p.sectionTitle || '').toLowerCase(),
        bodyLower: textParts.join(' ').toLowerCase(),
      };
    });
  }
  return _searchIndex;
}

export function searchPages(query: string): DocPage[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_PAGES;

  const index = getSearchIndex();
  const titlePrefixMatches = index
    .filter((item) => item.titleLower.startsWith(q))
    .map((item) => item.page);
  if (titlePrefixMatches.length > 0) return titlePrefixMatches;

  const titleMatches: DocPage[] = [];
  const summaryMatches: DocPage[] = [];
  const bodyMatches: DocPage[] = [];

  for (const item of index) {
    if (item.titleLower.includes(q)) {
      titleMatches.push(item.page);
    } else if (item.summaryLower.includes(q) || item.sectionLower.includes(q)) {
      summaryMatches.push(item.page);
    } else if (item.bodyLower.includes(q)) {
      bodyMatches.push(item.page);
    }
  }

  if (titleMatches.length > 0) return titleMatches;
  return [...summaryMatches, ...bodyMatches];
}
