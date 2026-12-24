// Bundles each game's TypeScript into its public/main.js: npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const GAMES = {
  'pocket-monsters': ['core/types', 'core/monsters', 'core/map', 'core/battle', 'client/audio', 'client/sprites', 'client/main'],
  'pocket-survivors': ['core/types', 'core/engine', 'client/audio', 'client/main'],
};

for (const [game, files] of Object.entries(GAMES)) {
  const root = new URL(`../games/${game}/`, import.meta.url);
  const parts = files.map((file) => {
    const js = stripTypeScriptTypes(readFileSync(new URL(`src/${file}.ts`, root), 'utf8').replace(/\r\n/g, '\n'))
      // All modules share one function scope, so their import/export keywords go.
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/^\s*export\s+\{[^}]*\};?\s*$/gm, '')
      .replace(/^\s*export\s+(const|let|var|function|class)\s+/gm, '$1 ');
    return `\n// --- src/${file}.ts ---\n${js}`;
  });
  const out = new URL('public/main.js', root);
  writeFileSync(out, `// Built by scripts/build.ts; edit src/ instead\n(function () {\n"use strict";\n${parts.join('\n')}\n})();\n`);
  console.log(`built ${game}`);
}
