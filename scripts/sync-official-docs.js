const fs = require('fs');
const path = require('path');

const SCRATCH_DOCS = '/home/yared2124/.gemini/antigravity-ide/brain/2dd4033b-0a79-4362-a837-54b8d0e3974e/scratch/nestjs-docs';
const CONTENT_DIR = path.join(SCRATCH_DOCS, 'content');
const NAV_FILE = path.join(SCRATCH_DOCS, 'src/app/shared/nav/nav-items.ts');

const ts = require(path.join(process.cwd(), 'node_modules/typescript'));
const navContent = fs.readFileSync(NAV_FILE, 'utf8');
const trans = ts.transpileModule(navContent, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const sandbox = {};
new Function('exports', trans.outputText)(sandbox);
const NAV_ITEMS = sandbox.NAV_ITEMS;

const CONTENT_ALIASES = {
  '/': 'introduction',
  '/providers': 'components',
  '/middleware': 'middlewares',
  '/standalone-applications': 'application-context',
  '/migration-guide': 'migration',
  '/fundamentals/custom-providers': 'fundamentals/dependency-injection',
  '/fundamentals/async-providers': 'fundamentals/async-components',
  '/fundamentals/injection-scopes': 'fundamentals/provider-scopes',
  '/fundamentals/module-ref': 'fundamentals/module-reference',
  '/fundamentals/testing': 'fundamentals/unit-testing',
  '/data/mongodb': 'data/mongo',
  '/http/session': 'http/sessions',
  '/security/encryption-and-hashing': 'security/encryption-hashing',
  '/graphql/resolvers': 'graphql/resolvers-map',
  '/graphql/generating-sdl': 'graphql/schema-generator',
  '/graphql/other-features': 'graphql/guards-interceptors',
  '/cli/monorepo': 'cli/workspaces',
  '/faq/common-errors': 'faq/errors',
  '/devtools/ci-cd-integration': 'devtools/ci-cd',
  '/discover/companies': 'discover/who-uses',
};

// Map each section to a suitable Ionicons icon
const SECTION_ICONS = {
  'Introduction': 'book',
  'Overview': 'layers',
  'Fundamentals': 'construct',
  'Application': 'apps',
  'Data': 'server',
  'Security': 'shield-checkmark',
  'HTTP': 'globe',
  'Observability': 'pulse',
  'Reliability': 'shield-half',
  'GraphQL': 'git-network',
  'WebSockets': 'swap-horizontal',
  'Microservices': 'hardware-chip',
  'Deployment': 'cloud-upload',
  'Standalone apps': 'terminal',
  'CLI': 'code-working',
  'OpenAPI': 'document-text',
  'Recipes': 'restaurant',
  'FAQ': 'help-circle',
  'Devtools': 'hammer',
  'Migration guide': 'git-pull-request',
  'Discover': 'compass',
  'Support us': 'heart',
};

const PAGE_ICONS = {
  'first-steps': 'rocket',
  'controllers': 'flash',
  'providers': 'cube',
  'modules': 'grid',
  'middleware': 'swap-vertical',
  'exception-filters': 'alert-circle',
  'pipes': 'funnel',
  'guards': 'key',
  'interceptors': 'shuffle',
  'custom-decorators': 'bookmark',
  'authentication': 'lock-closed',
  'authorization': 'shield',
  'typeorm': 'server',
  'mongodb': 'leaf',
  'prisma': 'prism',
  'caching': 'speedometer',
  'gateways': 'wifi',
  'redis': 'logo-buffer',
  'testing': 'flask',
};

function getSectionId(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function getPageId(sectionId, pathStr) {
  const clean = pathStr.replace(/^\//, '').replace(/\//g, '-');
  return clean || 'introduction';
}

function getFilePath(routePath) {
  const rel = CONTENT_ALIASES[routePath] || routePath.replace(/^\//, '');
  return path.join(CONTENT_DIR, `${rel}.md`);
}

function parseMarkdownBlocks(mdText) {
  const lines = mdText.split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const startI = i;
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('<!--')) {
      while (i < lines.length && !lines[i].includes('-->')) i++;
      i++;
      continue;
    }

    if (trimmed.startsWith('<')) {
      if (trimmed.startsWith('<div class="file-tree">')) {
        const treeLines = [];
        let indent = 0;
        i++;
        while (i < lines.length) {
          const cur = lines[i];
          if (cur.includes('<div class="children">')) indent += 2;
          const clean = cur.replace(/<[^>]+>/g, '').trim();
          if (clean) {
            const prefix = indent === 0 ? '📁 ' : '├── ';
            treeLines.push(' '.repeat(indent) + prefix + clean);
          }
          if (cur.includes('</div>') && indent > 0 && !cur.includes('<div')) {
            indent = Math.max(0, indent - 2);
          }
          if (cur.includes('</div></div></div>') || (indent === 0 && cur.includes('</div>') && !cur.includes('<div class="item">'))) {
            i++;
            break;
          }
          i++;
        }
        if (treeLines.length > 0) {
          blocks.push({ t: 'code', code: treeLines.join('\n'), lang: 'tree', filename: 'Project Structure' });
        }
        continue;
      }

      if (
        trimmed.startsWith('<app-banner') ||
        trimmed.startsWith('<figure') ||
        trimmed.startsWith('<div') ||
        trimmed.startsWith('<table') ||
        trimmed.startsWith('<script') ||
        trimmed.startsWith('<style')
      ) {
        const match = trimmed.match(/^<([a-zA-Z0-9_-]+)/);
        const tag = match ? match[1] : '';
        if (tag && !trimmed.includes(`</${tag}>`) && !trimmed.endsWith('/>')) {
          i++;
          while (i < lines.length && !lines[i].includes(`</${tag}>`)) i++;
          if (i < lines.length) i++;
          continue;
        } else {
          i++;
          continue;
        }
      }

      const cleanText = trimmed.replace(/<[^>]+>/g, '').trim();
      if (cleanText) blocks.push({ t: 'p', text: cleanText });
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const langMatch = trimmed.match(/^```(\w+)?/);
      const lang = langMatch && langMatch[1] ? langMatch[1] : 'typescript';
      i++;
      const codeLines = [];
      let filename = undefined;

      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        const curLine = lines[i];
        const trimmedCur = curLine.trim();

        if (trimmedCur.startsWith('@@filename(')) {
          const fnMatch = trimmedCur.match(/@@filename\(([^)]+)\)/);
          if (fnMatch) {
            let fn = fnMatch[1];
            if (!fn.includes('.')) fn += '.ts';
            filename = fn;
          }
        } else if (trimmedCur === '@@switch') {
          while (i < lines.length && !lines[i].trim().startsWith('```')) i++;
          break;
        } else {
          codeLines.push(curLine);
        }
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) i++;
      const fullCode = codeLines.join('\n').trim();
      if (fullCode) {
        blocks.push({ t: 'code', code: fullCode, lang, ...(filename ? { filename } : {}) });
      }
      continue;
    }

    if (trimmed.startsWith('#')) {
      const match = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        blocks.push({ t: 'h', level: match[1].length, text: match[2].trim() });
        i++;
        continue;
      }
    }

    if (trimmed.startsWith('>')) {
      const calloutLines = [];
      let kind = 'info';
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        let content = lines[i].trim().replace(/^>\s*/, '');
        if (content.toLowerCase().startsWith('warning')) {
          kind = 'warning';
          content = content.replace(/^warning\s*/i, '');
        } else if (content.toLowerCase().startsWith('info')) {
          kind = 'info';
          content = content.replace(/^info\s*/i, '');
        }
        calloutLines.push(content);
        i++;
      }
      const calloutText = calloutLines.join(' ').trim();
      if (calloutText) blocks.push({ t: 'callout', kind, text: calloutText });
      continue;
    }

    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const parseRow = (r) => r.split('|').slice(1, -1).map((c) => c.trim());
        blocks.push({ t: 'table', headers: parseRow(tableLines[0]), rows: tableLines.slice(2).map(parseRow) });
        continue;
      }
    }

    if (/^[-*+]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const items = [];
      const isOrdered = /^\d+\.\s+/.test(trimmed);
      while (i < lines.length && (/^[-*+]\s+/.test(lines[i].trim()) || /^\d+\.\s+/.test(lines[i].trim()))) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, '').replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push({ t: 'list', items, ...(isOrdered ? { ordered: true } : {}) });
      continue;
    }

    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('<')
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    if (pLines.length > 0) {
      blocks.push({ t: 'p', text: pLines.join(' ') });
    }

    if (i === startI) i++;
  }

  return blocks;
}

function extractSummary(blocks, fallback) {
  for (const b of blocks) {
    if (b.t === 'p' && b.text.length > 20) {
      const clean = b.text
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[*_`]/g, '')
        .trim();
      const sentence = clean.match(/^.*?[.!?](?=\s|$)/)?.[0] || clean;
      return sentence.slice(0, 150);
    }
  }
  return fallback;
}

// Build all sections and pages
const sections = [];

NAV_ITEMS.forEach((navSec) => {
  const sectionId = getSectionId(navSec.title);
  const sectionIcon = SECTION_ICONS[navSec.title] || 'document-text';
  const navPages = navSec.children
    ? navSec.children.filter((c) => c.path && !c.externalUrl)
    : navSec.path && !navSec.externalUrl
    ? [navSec]
    : [];

  if (navPages.length === 0) return;

  const pages = [];

  navPages.forEach((navPage) => {
    const filePath = getFilePath(navPage.path);
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}`);
      return;
    }

    const rawMd = fs.readFileSync(filePath, 'utf8');
    const blocks = parseMarkdownBlocks(rawMd);
    const pageId = getPageId(sectionId, navPage.path);
    const summary = extractSummary(blocks, `${navPage.title} documentation in NestJS.`);
    const icon = PAGE_ICONS[pageId] || sectionIcon;

    pages.push({
      id: pageId,
      path: navPage.path,
      title: navPage.title,
      summary,
      icon,
      sectionId,
      sectionTitle: navSec.title,
      blocks,
    });
  });

  if (pages.length > 0) {
    sections.push({
      id: sectionId,
      title: navSec.title,
      subtitle: `${pages.length} topics • Official guide`,
      icon: sectionIcon,
      pages,
    });
  }
});

const totalDocsCount = sections.reduce((acc, s) => acc + s.pages.length, 0);
console.log(`Generated ${sections.length} sections with ${totalDocsCount} pages!`);

const outPath = path.join(process.cwd(), 'src/data/official-docs.json');
fs.writeFileSync(outPath, JSON.stringify(sections, null, 2), 'utf8');

const stat = fs.statSync(outPath);
console.log(`Saved to ${outPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
