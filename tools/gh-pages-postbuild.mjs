// GitHub Pages helpers, run after `ng build`:
//  - 404.html = index.html, so deep links (/career, /cv...) are served by the Angular router;
//  - .nojekyll, so files/folders starting with "_" are published as-is.
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist', 'portifolio-pixel', 'browser');
const index = join(dist, 'index.html');

if (!existsSync(index)) {
  console.error(`[gh-pages] ${index} not found. Run "ng build" first.`);
  process.exit(1);
}

copyFileSync(index, join(dist, '404.html'));
writeFileSync(join(dist, '.nojekyll'), '');
console.log('[gh-pages] 404.html and .nojekyll written to', dist);
