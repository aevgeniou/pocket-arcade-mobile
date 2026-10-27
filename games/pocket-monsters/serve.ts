import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { extname, join } from 'node:path';

const root = import.meta.dirname;
const publicDir = join(root, 'public');
const PORT = Number(process.env.PORT ?? 3000);

const SOURCE_FILES = [
  'src/core/types.ts',
  'src/core/monsters.ts',
  'src/core/map.ts',
  'src/core/battle.ts',
  'src/client/audio.ts',
  'src/client/sprites.ts',
  'src/client/main.ts',
];

export function buildClientBundle(): string {
  const chunks: string[] = [
    '// Auto-generated bundle for Pocket Monsters Mobile PWA',
    '(function () {',
    '"use strict";',
  ];

  for (const relPath of SOURCE_FILES) {
    const fullPath = join(root, relPath);
    const tsCode = readFileSync(fullPath, 'utf8');
    const jsCode = stripTypeScriptTypes(tsCode);

    const cleaned = jsCode
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/^\s*export\s+\{[^}]*\};?\s*$/gm, '')
      .replace(/^\s*export\s+(const|let|var|function|class)\s+/gm, '$1 ');

    chunks.push(`\n// --- ${relPath} ---\n` + cleaned);
  }

  chunks.push('})();\n');
  return chunks.join('\n');
}

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

if (process.argv.includes('--print-bundle')) {
  process.stdout.write(buildClientBundle());
  process.exit(0);
}

const server = createServer((req, res) => {
  const urlPath = (req.url ?? '/').split('?')[0] ?? '/';

  if (urlPath === '/main.js') {
    const bundle = buildClientBundle();
    res.writeHead(200, { 'Content-Type': MIME_TYPES['.js'] });
    res.end(bundle);
    return;
  }

  const safeFile = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const filePath = join(publicDir, safeFile);

  if (!existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
    return;
  }

  const ext = extname(filePath);
  const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(readFileSync(filePath));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Pocket Monsters Mobile PWA running at http://localhost:${PORT}`);
});
