import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { join } from 'node:path';

const root = 'C:/Users/aevge/pocket-monsters-mobile';

const filesInOrder = [
  'src/core/types.ts',
  'src/core/monsters.ts',
  'src/core/map.ts',
  'src/core/battle.ts',
  'src/client/audio.ts',
  'src/client/sprites.ts',
  'src/client/main.ts',
];

const chunks: string[] = [
  '// Auto-generated bundle for Pocket Monsters Mobile PWA',
  '(function () {',
  '"use strict";',
];

for (const relPath of filesInOrder) {
  const fullPath = join(root, relPath);
  const tsCode = readFileSync(fullPath, 'utf8');
  const jsCode = stripTypeScriptTypes(tsCode);

  // Strip ES module import/export keywords so all modules share the IIFE scope cleanly
  const cleaned = jsCode
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+\{[^}]*\};?\s*$/gm, '')
    .replace(/^\s*export\s+(const|let|var|function|class)\s+/gm, '$1 ');

  chunks.push(`\n// --- ${relPath} ---\n` + cleaned);
}

chunks.push('})();\n');

const outPath = join(root, 'public/main.js');
writeFileSync(outPath, chunks.join('\n'), 'utf8');
console.log(`Built ${outPath} successfully!`);
