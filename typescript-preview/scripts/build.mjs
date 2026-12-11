import ts from 'typescript';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../src/', import.meta.url));
async function walk(dir) {
 const files = [];
 for (const entry of await readdir(dir, {withFileTypes:true})) {
  const path = join(dir,entry.name);
  if(entry.isDirectory()) files.push(...await walk(path));
  else if(entry.name.endsWith('.ts')&&!entry.name.endsWith('.d.ts')) files.push(path);
 }
 return files;
}
const outputs=[];
for(const path of await walk(root)) {
 const source=await readFile(path,'utf8');
 const result=ts.transpileModule(source,{fileName:path,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,verbatimModuleSyntax:true}});
 const errors=(result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
 if(errors.length) throw Error(ts.formatDiagnosticsWithColorAndContext(errors,{getCurrentDirectory:()=>process.cwd(),getCanonicalFileName:x=>x,getNewLine:()=> '\n'}));
 outputs.push([path.replace(/\.ts$/,'.js'),'// Generated from TypeScript; edit the adjacent .ts file instead.\n'+result.outputText]);
}
for(const [path,content] of outputs) await writeFile(path,content);
console.log('Compiled '+outputs.length+' TypeScript modules.');
