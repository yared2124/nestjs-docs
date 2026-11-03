import { Ionicons } from '@expo/vector-icons';
import officialDocsData from './official-docs.json';

export type IconName = keyof typeof Ionicons.glyphMap;

export type Block =
  | { t: 'h'; text: string; level?: number }
  | { t: 'p'; text: string }
  | { t: 'list'; items: string[]; ordered?: boolean }
  | { t: 'check'; items: string[] }
  | { t: 'code'; code: string; lang?: string; filename?: string }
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

export function searchPages(query: string): DocPage[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_PAGES;

  return ALL_PAGES.filter((p) => {
    if (p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)) return true;
    return p.blocks.some((b) => {
      if (b.t === 'list' || b.t === 'check') return b.items.some((i) => i.toLowerCase().includes(q));
      if (b.t === 'code') return b.code.toLowerCase().includes(q);
      if (b.t === 'callout') return b.text.toLowerCase().includes(q);
      if (b.t === 'table') {
        return (
          b.headers.some((h) => h.toLowerCase().includes(q)) ||
          b.rows.some((row) => row.some((cell) => cell.toLowerCase().includes(q)))
        );
      }
      return b.text.toLowerCase().includes(q);
    });
  });
}
