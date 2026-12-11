// Compiles src/**/*.ts to browser-ready .js next to each source file.
// Every relative module import is stamped with ONE content hash (?v=<hash>), so a changed
// source invalidates the browser cache everywhere and no module can ever be loaded twice
// under two different version strings. index.html's main.js and main.css links are stamped too.
// Usage: node scripts/build.mjs [--check]   (--check fails if committed output is out of date)
import ts from 'typescript';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const check = process.argv.includes('--check');
const root = fileURLToPath(new URL('../', import.meta.url));
const src = join(root, 'src');

async function walk(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) files.push(path);
  }
  return files.sort();
}

const sources = await walk(src);
const css = join(src, 'styles/main.css');
const hash = createHash('sha1');
for (const path of [...sources, css]) hash.update(path.slice(root.length)).update(await readFile(path));
const version = hash.digest('hex').slice(0, 10);

const stamp = (code) => code.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"?]+\.js)\2/g, (_, pre, q, spec) => `${pre}${q}${spec}?v=${version}${q}`);

const outputs = [];
for (const path of sources) {
  const source = await readFile(path, 'utf8');
  const result = ts.transpileModule(source, {
    fileName: path,
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: true },
  });
  const errors = (result.diagnostics ?? []).filter((d) => d.category === ts.DiagnosticCategory.Error);
  if (errors.length) throw Error(ts.formatDiagnostics(errors, { getCurrentDirectory: () => process.cwd(), getCanonicalFileName: (x) => x, getNewLine: () => '\n' }));
  outputs.push([path.replace(/\.ts$/, '.js'), '// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.\n' + stamp(result.outputText)]);
}
const htmlPath = join(root, 'index.html');
const html = (await readFile(htmlPath, 'utf8'))
  .replace(/(src\/main\.js)\?v=[^"']*/, `$1?v=${version}`)
  .replace(/(src\/styles\/main\.css)\?v=[^"']*/, `$1?v=${version}`);
outputs.push([htmlPath, html]);

let stale = 0;
for (const [path, content] of outputs) {
  let current = null;
  try { current = await readFile(path, 'utf8'); } catch { /* missing */ }
  if (current !== content) {
    stale++;
    if (check) console.error('Out of date: ' + path.slice(root.length));
    else await writeFile(path, content);
  }
}
if (check && stale) { console.error(`${stale} generated file(s) are out of date. Run: npm run build`); process.exit(1); }
console.log((check ? 'Verified ' : 'Compiled ') + sources.length + ' TypeScript modules, version ' + version + '.');
