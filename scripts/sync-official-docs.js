const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ts = require('typescript');

const REPO = 'nestjs/docs.nestjs.com';
const BRANCH = 'master';
const API_ROOT = `https://api.github.com/repos/${REPO}`;
const RAW_ROOT = `https://raw.githubusercontent.com/${REPO}`;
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

const SECTION_ICONS = {
  Introduction: 'book',
  Overview: 'layers',
  Fundamentals: 'construct',
  Application: 'apps',
  Data: 'server',
  Security: 'shield-checkmark',
  HTTP: 'globe',
  Observability: 'pulse',
  Reliability: 'shield-half',
  GraphQL: 'git-network',
  WebSockets: 'swap-horizontal',
  Microservices: 'hardware-chip',
  Deployment: 'cloud-upload',
  'Standalone apps': 'terminal',
  CLI: 'code-working',
  OpenAPI: 'document-text',
  Recipes: 'restaurant',
  FAQ: 'help-circle',
  Devtools: 'hammer',
  'Migration guide': 'git-pull-request',
  Discover: 'compass',
  'Support us': 'heart',
};

const PAGE_ICONS = {
  'first-steps': 'rocket',
  controllers: 'flash',
  providers: 'cube',
  modules: 'grid',
  middleware: 'swap-vertical',
  'exception-filters': 'alert-circle',
  pipes: 'funnel',
  guards: 'key',
  interceptors: 'shuffle',
  'custom-decorators': 'bookmark',
  authentication: 'lock-closed',
  authorization: 'shield',
  typeorm: 'server',
  mongodb: 'leaf',
  prisma: 'prism',
  caching: 'speedometer',
  gateways: 'wifi',
  redis: 'logo-buffer',
  testing: 'flask',
};

async function fetchResponse(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'nestjs-mobile-docs-sync' },
  });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status} ${response.statusText}): ${url}`);
  }
  return response;
}

async function fetchText(url) {
  return (await fetchResponse(url)).text();
}

async function mapConcurrent(items, limit, callback) {
  const results = new Array(items.length);
  let nextIndex = 0;
  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await callback(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function getPropertyName(name) {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text;
  return undefined;
}

function readLiteral(node) {
  if (ts.isStringLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(readLiteral);
  if (ts.isObjectLiteralExpression(node)) {
    const value = {};
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const name = getPropertyName(property.name);
      if (name) value[name] = readLiteral(property.initializer);
    }
    return value;
  }
  throw new Error(`Unsupported value in official NAV_ITEMS: ${node.getText()}`);
}

function parseNavigation(source) {
  const sourceFile = ts.createSourceFile('nav-items.ts', source, ts.ScriptTarget.Latest, true);
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === 'NAV_ITEMS' && declaration.initializer) {
        return readLiteral(declaration.initializer);
      }
    }
  }
  throw new Error('Could not find NAV_ITEMS in the official navigation source.');
}

function getSectionId(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function getPageId(pathStr) {
  return pathStr.replace(/^\//, '').replace(/\//g, '-') || 'introduction';
}

function getMarkdownPath(routePath) {
  return `content/${CONTENT_ALIASES[routePath] || routePath.replace(/^\//, '')}.md`;
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function convertInlineHtml(value) {
  return decodeHtmlEntities(value)
    .replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_, attributes, content) => {
      const href = attributes.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const label = convertInlineHtml(content).replace(/^\s+|\s+$/g, '');
      return href ? `[${label}](${href[1] || href[2] || href[3]})` : label;
    })
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, content) => `\`${decodeHtmlEntities(content.replace(/<[^>]+>/g, ''))}\``)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|li|h[1-6])\s*>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<[^>]+>/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

function normalizeTable(headers, rows) {
  const width = Math.max(headers.length, ...rows.map((row) => row.length));
  const pad = (row) => [...row, ...Array(Math.max(0, width - row.length)).fill('')];
  return { headers: pad(headers), rows: rows.map(pad) };
}

function getHtmlBlock(lines, startIndex, tag) {
  const content = [];
  let depth = 0;
  let i = startIndex;
  const tagRegex = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
  for (; i < lines.length; i++) {
    const line = lines[i];
    content.push(line);
    for (const match of line.matchAll(tagRegex)) {
      if (/^<\//.test(match[0])) depth--;
      else if (!/\/>$/.test(match[0])) depth++;
    }
    if (depth <= 0) {
      i++;
      break;
    }
  }
  return { html: content.join('\n'), nextIndex: i };
}

function parseHtmlTable(html) {
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((match) =>
    [...match[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) => convertInlineHtml(cell[1])),
  ).filter((row) => row.length > 0);
  if (rows.length === 0) return undefined;
  const normalized = normalizeTable(rows[0], rows.slice(1));
  return { t: 'table', ...normalized };
}

function parseMarkdownBlocks(mdText, imageUrls = new Set()) {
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
          if (clean) treeLines.push(`${' '.repeat(indent)}${indent === 0 ? '📁 ' : '├── '}${clean}`);
          if (cur.includes('</div>') && indent > 0 && !cur.includes('<div')) indent = Math.max(0, indent - 2);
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

      const rootTag = trimmed.match(/^<([a-zA-Z][\w-]*)\b/i)?.[1]?.toLowerCase();
      if (rootTag && ['figure', 'div', 'app-banner', 'table', 'script', 'style', 'blockquote'].includes(rootTag)) {
        const { html, nextIndex } = getHtmlBlock(lines, i, rootTag);
        i = nextIndex;
        if (rootTag === 'app-banner' || rootTag === 'script' || rootTag === 'style') continue;
        if (rootTag === 'table') {
          const table = parseHtmlTable(html);
          if (table) blocks.push(table);
          continue;
        }
        const imageTags = [...html.matchAll(/<img\b([^>]*)\/?>/gi)];
        for (const match of imageTags) {
          const srcMatch = match[1].match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
          if (!srcMatch) continue;
          const src = srcMatch[1] || srcMatch[2] || srcMatch[3];
          const altMatch = match[1].match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
          imageUrls.add(src);
          blocks.push({ t: 'image', src, ...(altMatch ? { alt: altMatch[1] || altMatch[2] || altMatch[3] } : {}) });
        }
        if (rootTag === 'figure') {
          const caption = convertInlineHtml(html.replace(/<img\b[^>]*\/?>/gi, ''));
          if (caption) blocks.push({ t: 'p', text: caption });
          continue;
        }
        const unwrapped = html
          .replace(new RegExp(`<\\/?${rootTag}\\b[^>]*>`, 'gi'), '')
          .replace(/<img\b[^>]*\/?>/gi, '')
          .replace(/<app-banner\b[^>]*>[\s\S]*?<\/app-banner>/gi, '');
        const innerBlocks = parseMarkdownBlocks(unwrapped, imageUrls);
        blocks.push(...innerBlocks);
        continue;
      }

      const cleanText = convertInlineHtml(trimmed);
      if (cleanText) blocks.push({ t: 'p', text: cleanText });
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const langMatch = trimmed.match(/^```(\w+)?/);
      const lang = langMatch && langMatch[1] ? langMatch[1] : 'typescript';
      i++;
      const codeLines = [];
      let filename;

      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        const curLine = lines[i];
        const trimmedCur = curLine.trim();
        if (trimmedCur.startsWith('@@filename(')) {
          const fnMatch = trimmedCur.match(/@@filename\(([^)]+)\)/);
          if (fnMatch) {
            let fn = fnMatch[1];
            const hasFileExtension = /\.(?:[cm]?[jt]sx?|json|html?|css|scss|sass|less|ya?ml|md|sh|graphql|gql|proto|txt|xml|sql|vue|svelte)$/i.test(fn);
            if (!hasFileExtension) fn += '.ts';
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
      if (fullCode) blocks.push({ t: 'code', code: fullCode, lang, ...(filename ? { filename } : {}) });
      continue;
    }

    if (trimmed.startsWith('#')) {
      const match = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        blocks.push({ t: 'h', level: match[1].length, text: convertInlineHtml(match[2].trim()) });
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
      const calloutText = convertInlineHtml(calloutLines.join(' '));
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
        const parseRow = (row) => row.split('|').slice(1, -1).map((cell) => convertInlineHtml(cell.trim()));
        const headers = parseRow(tableLines[0]);
        const rows = tableLines.slice(1).filter((row) => !/^\|?[\s:|-]+\|?$/.test(row)).map(parseRow);
        blocks.push({ t: 'table', ...normalizeTable(headers, rows) });
        continue;
      }
    }

    if (/^[-*+]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const items = [];
      const isOrdered = /^\d+\.\s+/.test(trimmed);
      while (i < lines.length && (/^[-*+]\s+/.test(lines[i].trim()) || /^\d+\.\s+/.test(lines[i].trim()))) {
        items.push(convertInlineHtml(lines[i].trim().replace(/^[-*+]\s+/, '').replace(/^\d+\.\s+/, '')));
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
      const text = convertInlineHtml(pLines.join(' '));
      const imagePattern = /!\[([^\]]*)\]\(([^)]+)\)/g;
      let lastIndex = 0;
      let match;
      while ((match = imagePattern.exec(text)) !== null) {
        const preceding = text.slice(lastIndex, match.index).trim();
        if (preceding) blocks.push({ t: 'p', text: preceding });
        imageUrls.add(match[2]);
        blocks.push({ t: 'image', src: match[2], ...(match[1] ? { alt: match[1] } : {}) });
        lastIndex = imagePattern.lastIndex;
      }
      const trailing = text.slice(lastIndex).trim();
      if (trailing) blocks.push({ t: 'p', text: trailing });
    }

    if (i === startI) i++;
  }

  return blocks;
}

function extractSummary(blocks, fallback) {
  for (const block of blocks) {
    if (block.t === 'p' && block.text.length > 20) {
      const clean = block.text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').trim();
      const sentence = clean.match(/^.*?[.!?](?=\s|$)/)?.[0] || clean;
      return sentence.slice(0, 150);
    }
  }
  return fallback;
}

function resolveImageSource(imageUrl, treePaths, commit) {
  const parsed = new URL(imageUrl, 'https://docs.nestjs.com');
  const basename = path.posix.basename(decodeURIComponent(parsed.pathname));
  if (parsed.protocol !== 'https:') throw new Error(`Only HTTPS image sources can be bundled: ${imageUrl}`);
  if (parsed.hostname !== 'docs.nestjs.com') {
    if (!/\.(png|jpe?g|webp|gif)$/i.test(basename)) {
      throw new Error(`Unsupported offline image format for ${imageUrl}`);
    }
    return parsed.href;
  }
  const candidates = [...treePaths].filter((sourcePath) =>
    (sourcePath.startsWith('src/assets/') || /\/assets\//.test(sourcePath)) &&
    path.posix.basename(sourcePath) === basename,
  );
  candidates.sort((a, b) => {
    const score = (item) => item.startsWith('src/assets/') ? 100 : Number(item.match(/dist\/v(\d+)/)?.[1] || 0);
    return score(b) - score(a);
  });
  const selected = candidates[0];
  if (!/\.(png|jpe?g|webp|gif)$/i.test(basename)) {
    throw new Error(`Unsupported offline image format for ${imageUrl}`);
  }
  if (selected) return `${RAW_ROOT}/${commit}/${selected}`;
  return parsed.href;
}

async function main() {
  const commitData = await (await fetchResponse(`${API_ROOT}/commits/${BRANCH}`)).json();
  const commit = commitData.sha;
  const treeData = await (await fetchResponse(`${API_ROOT}/git/trees/${commit}?recursive=1`)).json();
  if (treeData.truncated) throw new Error('Official source tree was truncated; refusing to sync incomplete documentation.');
  const treePaths = new Set(treeData.tree.filter((item) => item.type === 'blob').map((item) => item.path));
  const navPath = 'src/app/shared/nav/nav-items.ts';
  const navItems = parseNavigation(await fetchText(`${RAW_ROOT}/${commit}/${navPath}`));
  const imageUrls = new Set();
  const missingPaths = [];
  const navPageEntries = [];

  for (const navSection of navItems) {
    const navPages = navSection.children
      ? navSection.children.filter((child) => child.path && !child.externalUrl)
      : navSection.path && !navSection.externalUrl
        ? [navSection]
        : [];
    for (const navPage of navPages) {
      const markdownPath = getMarkdownPath(navPage.path);
      if (!treePaths.has(markdownPath)) {
        missingPaths.push(`${navPage.path} -> ${markdownPath}`);
      }
      navPageEntries.push({ navSection, navPage, markdownPath });
    }
  }

  if (missingPaths.length > 0) {
    throw new Error(`Official pages were missing (${missingPaths.length}):\n${missingPaths.join('\n')}`);
  }

  const generatedPages = await mapConcurrent(navPageEntries, 8, async ({ navSection, navPage, markdownPath }) => {
    const markdown = await fetchText(`${RAW_ROOT}/${commit}/${markdownPath}`);
    const blocks = parseMarkdownBlocks(markdown, imageUrls);
    const sectionId = getSectionId(navSection.title);
    const pageId = getPageId(navPage.path);
    return {
      id: pageId,
      path: navPage.path,
      title: navPage.title,
      summary: extractSummary(blocks, `${navPage.title} documentation in NestJS.`),
      icon: PAGE_ICONS[pageId] || SECTION_ICONS[navSection.title] || 'document-text',
      sectionId,
      sectionTitle: navSection.title,
      blocks,
    };
  });
  const pagesBySection = new Map();
  for (const page of generatedPages) {
    const pages = pagesBySection.get(page.sectionId) || [];
    pages.push(page);
    pagesBySection.set(page.sectionId, pages);
  }
  const sections = navItems.flatMap((navSection) => {
    const sectionId = getSectionId(navSection.title);
    const pages = pagesBySection.get(sectionId) || [];
    if (pages.length === 0) return [];
    return [{
      id: sectionId,
      title: navSection.title,
      subtitle: `${pages.length} topics • Official guide`,
      icon: SECTION_ICONS[navSection.title] || 'document-text',
      pages,
    }];
  });

  const imageEntries = [...imageUrls].map((imageUrl) => ({
    imageUrl,
    sourceUrl: resolveImageSource(imageUrl, treePaths, commit),
  }));
  const imageAssets = await mapConcurrent(imageEntries, 8, async ({ imageUrl, sourceUrl }) => {
    const extension = path.extname(new URL(imageUrl, 'https://docs.nestjs.com').pathname).toLowerCase();
    const filename = `${crypto.createHash('sha256').update(imageUrl).digest('hex').slice(0, 16)}${extension}`;
    const response = await fetchResponse(sourceUrl);
    const contentType = response.headers.get('content-type') || '';
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (!contentType.startsWith('image/')) {
      throw new Error(`Expected an image from ${sourceUrl}, received ${contentType || 'an unknown content type'}`);
    }
    if (contentLength > 12 * 1024 * 1024) throw new Error(`Image is too large to bundle: ${sourceUrl}`);
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length > 12 * 1024 * 1024) throw new Error(`Image is too large to bundle: ${sourceUrl}`);
    return { imageUrl, filename, data };
  });

  const root = process.cwd();
  const assetDirectory = path.join(root, 'assets/docs');
  fs.mkdirSync(assetDirectory, { recursive: true });
  for (const asset of imageAssets) {
    fs.writeFileSync(path.join(assetDirectory, asset.filename), asset.data);
  }
  const imageRegistry = [
    'export const DOC_IMAGES: Record<string, number> = {',
    ...imageAssets.map(({ imageUrl, filename }) =>
      `  ${JSON.stringify(imageUrl)}: require('../../assets/docs/${filename}'),`,
    ),
    '};',
    '',
  ].join('\n');

  const syncedAt = new Date().toISOString();
  const metadata = {
    sourceRepo: `https://github.com/${REPO}`,
    sourceBranch: BRANCH,
    sourceCommit: commit,
    sourceCommitDate: commitData.commit.committer.date,
    syncedAt,
  };
  const docsPath = path.join(root, 'src/data/official-docs.json');
  fs.writeFileSync(docsPath, JSON.stringify(sections, null, 2), 'utf8');
  fs.writeFileSync(path.join(root, 'src/data/official-docs-meta.json'), `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');
  fs.writeFileSync(path.join(root, 'src/data/official-doc-images.ts'), imageRegistry, 'utf8');
  const pageCount = sections.reduce((total, section) => total + section.pages.length, 0);
  console.log(`Generated ${sections.length} sections with ${pageCount} pages and ${imageAssets.length} offline images.`);
  console.log(`Source: ${REPO}@${commit.slice(0, 12)} (${commitData.commit.committer.date})`);
  console.log(`Saved documentation to ${docsPath}`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Documentation sync failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { parseMarkdownBlocks };
