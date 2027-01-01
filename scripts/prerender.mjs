import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, '.prerender');
const SSR_ENTRY = path.join(SSR_DIR, 'entry-prerender.js');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

const HEAD_BLOCK_RE = /<!-- KMO_SEO_HEAD_START -->[\s\S]*?<!-- KMO_SEO_HEAD_END -->/;
const APP_MARKER = '<!-- KMO_APP_HTML -->';

async function main() {
  const template = await fs.readFile(TEMPLATE_PATH, 'utf-8');
  if (!HEAD_BLOCK_RE.test(template)) {
    throw new Error('Missing KMO_SEO_HEAD_START/END markers in dist/index.html');
  }
  if (!template.includes(APP_MARKER)) {
    throw new Error('Missing KMO_APP_HTML marker in dist/index.html');
  }

  const ssrModule = await import(pathToFileURL(SSR_ENTRY).href);
  const targets = ssrModule.getPrerenderTargets();

  for (const target of targets) {
    const { html, headTags } = ssrModule.renderRoute(target.routeState);
    const pageHtml = template
      .replace(HEAD_BLOCK_RE, `<!-- KMO_SEO_HEAD_START -->\n    ${headTags}\n    <!-- KMO_SEO_HEAD_END -->`)
      .replace(APP_MARKER, html);

    const outPath = path.join(DIST_DIR, target.outFile);
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, pageHtml, 'utf-8');
  }

  await fs.rm(SSR_DIR, { recursive: true, force: true });
  console.log(`Prerendered ${targets.length} pages into dist/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
