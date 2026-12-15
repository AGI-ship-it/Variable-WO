// Export the system's Lucide icons as SVG files (for Figma: createNodeFromSvg, or drag-and-drop).
// Usage: node export-icons.mjs figma-variables.json OUT_DIR
import { icons } from 'lucide';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [, , specPath = 'src/tokens/figma-variables.json', outDir = 'src/tokens/icons'] = process.argv;
const spec = JSON.parse(readFileSync(specPath, 'utf8')).icons;
const pascal = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const attrs = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
mkdirSync(outDir, { recursive: true });
let n = 0;
for (const name of spec.names) {
  const node = icons[pascal(name)];
  if (!node) { console.warn('missing', name); continue; }
  const children = node.map(([tag, a]) => `<${tag} ${attrs(a)}/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${spec.stroke}" stroke-linecap="round" stroke-linejoin="round">${children}</svg>`;
  writeFileSync(join(outDir, `${name}.svg`), svg);
  n++;
}
console.log(`${n} Lucide icons written to ${outDir}`);
