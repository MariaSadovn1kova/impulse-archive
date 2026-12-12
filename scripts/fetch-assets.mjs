import {readFile,mkdir,writeFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root = new URL('../',import.meta.url);
const media = JSON.parse(await readFile(new URL('src/data/media.json',root),'utf8'));
const assets = Object.values(media).flatMap(item => [
 item,
 ...(item.fallbackFile && item.fallbackUrl ? [{file:item.fallbackFile,url:item.fallbackUrl}] : []),
]);
await mkdir(new URL('public/media/',root),{recursive:true});
for(const item of assets){
 const destination = new URL('public/media/'+item.file,root);
 try { if((await stat(destination)).size > 1000){console.log('Already present:',item.file);continue;} } catch {}
 try {
  const response = await fetch(item.url,{headers:{'User-Agent':'ImpulseArchive/0.1 (noncommercial tabletop campaign asset downloader)'},signal:AbortSignal.timeout(30000)});
  if(!response.ok) throw new Error('HTTP '+response.status);
  const type = response.headers.get('content-type')||'';
  if(type.includes('text/')||type.includes('json')) throw new Error('Unexpected content type: '+type);
  const bytes = Buffer.from(await response.arrayBuffer());
  if(bytes.length<1000) throw new Error('Unexpectedly small file');
  await writeFile(destination,bytes); console.log('Saved',fileURLToPath(destination));
 } catch(error){console.warn('Could not download '+item.file+': '+error.message+'; browser will try the original URL.');}
}
const available=[];
for(const item of assets) {try{if((await stat(new URL('public/media/'+item.file,root))).size>1000)available.push(item.file);}catch{}}
await writeFile(new URL('src/data/local-media.json',root),JSON.stringify(available,null,2)+'\n');
