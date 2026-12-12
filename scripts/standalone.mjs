// Offline preview of the production build. All game assets stay local.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const dir = 'dist';
const html = readFileSync(join(dir,'index.html'),'utf8');
const read = path => readFileSync(join(dir,path),'utf8');
const files = {};
const mime = { '.mp3':'audio/mpeg', '.jpg':'image/jpeg', '.webp':'image/webp', '.png':'image/png', '.json':'application/json' };
for (const entry of readdirSync(dir,{recursive:true,withFileTypes:true})) {
  const format = mime[extname(entry.name)];
  if (!entry.isFile() || !format) continue;
  const path = join(entry.parentPath,entry.name).replaceAll('\\','/').slice(dir.length + 1);
  if (/^(assets\/voice\/(op-01|skin_yanyu_nightflight)\/|assets\/operators\/op-01-yanyu|assets\/nightflight\/yanyu|assets\/backgrounds\/bg-lobby)/.test(path)) continue;
  files['./'+path] = 'data:'+format+';base64,'+readFileSync(join(dir,path)).toString('base64');
}
const css = read(html.match(/href="([^"]+\.css)"/)[1]);
const js = read(html.match(/src="([^"]+\.js)"/)[1])
  .replace(/"(\.\/assets\/[^"]+\.(?:jpg|png|webp))"/g, (quoted, path) => {
    if (!files[path]) throw Error('Missing image ' + path);
    return 'offlineAssets['+quoted+']';
  }).replace(/<\/script/gi, '<\\/script');
const out = html.replace(/<script[^>]*><\/script>|<link[^>]*(?:stylesheet|manifest)[^>]*>/g,'')
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('</body>',()=>'<script type="module">\nconst offlineAssets='+JSON.stringify(files)+';\n'+
    'const fetch=(url,opts)=>{const file=offlineAssets[String(url).split("?")[0]];return file?window.fetch(file,opts):Promise.reject(Error("Offline preview"));};\n'+
    js+'\n</script></body>');
writeFileSync(process.argv[2] || 'standalone.html',out);
console.log('Embedded',Object.keys(files).length,'files');
