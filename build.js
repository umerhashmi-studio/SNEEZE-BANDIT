import {build} from 'esbuild';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
const file=(path)=>read(path,'utf8');
const js=await build({entryPoints:['src/game.js'],bundle:true,minify:true,target:'es2020',write:false,legalComments:'inline'});
const data=(f,t)=>'data:'+t+';base64,'+read(f).toString('base64');
let css=file('src/style.css');
for(let [font,weight] of [['lilita-one',400],['nunito',900]]){
 css=css.replace('@'+font,data('node_modules/@fontsource/'+font+'/files/'+font+'-latin-'+weight+'-normal.woff2','font/woff2'));
}
const licenses=['three','@fontsource/lilita-one','@fontsource/nunito'].map(i=>file('node_modules/'+i+'/LICENSE')).join('\n');
let html=file('src/shell.html').replace('/*STYLE*/',()=>css).replace('/*GAME*/',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')).replace('CREDITS',()=>licenses);
write('index.html',html);
for(let img of ['cover','market']){
 const path='assets/'+img+'.webp';
 html=html.replaceAll(path,data(path,'image/webp'));
}
write('Sneeze-Bandit.html',html);
