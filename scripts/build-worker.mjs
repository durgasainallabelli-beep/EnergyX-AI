import {readdir,readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createHash} from 'node:crypto';
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const assets={};
async function walk(path){for(const e of await readdir(path,{withFileTypes:true})){const full=join(path,e.name);if(e.isDirectory())await walk(full);else assets['/'+full.slice(5)]=[types[extname(full)]||'application/octet-stream',(await readFile(full)).toString('base64')]}}
await walk('dist');
const shell=['/',...Object.keys(assets).filter(x=>x!=='/index.html'&&x!=='/sw.js'&&!x.startsWith('/server/')&&!x.startsWith('/.openai/'))];
const buildId=createHash('sha256').update(JSON.stringify(assets)).digest('hex').slice(0,16);
const sw=(await readFile('dist/sw.js','utf8')).replace('__BUILD_ID__',buildId).replace('__SHELL_ASSETS__',JSON.stringify(shell));
await writeFile('dist/sw.js',sw);assets['/sw.js']=['text/javascript;charset=utf-8',Buffer.from(sw).toString('base64')];
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+(await readFile('worker/index.js','utf8')).replace("import {assets} from './assets.js';",''));await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Worker packaged with '+Object.keys(assets).length+' static assets');
