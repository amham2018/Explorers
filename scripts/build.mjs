import {readFile,writeFile} from 'node:fs/promises';
const source=name=>readFile(new URL('../src/'+name,import.meta.url),'utf8');
const [page,css,models,app]=await Promise.all(['page.html','style.css','models.js','app.js'].map(source));
const html=page.replace('/* EXPLORER_STYLES */',()=>css).replace('/* EXPLORER_MODELS */',()=>models).replace('/* EXPLORER_APP */',()=>app);
const output=new URL('../index.html',import.meta.url);
if(process.argv.includes('--check')){
  if(await readFile(output,'utf8')!==html)throw Error('Build index.html with node scripts/build.mjs');
}else await writeFile(output,html);
