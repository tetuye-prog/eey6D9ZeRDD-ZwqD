const fs=require('fs'),cp=require('child_process');
const h=fs.readFileSync('index.html','utf8');let i=0,bad=0;
for(const m of h.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)){const f=`/tmp/_chk${i++}.js`;fs.writeFileSync(f,m[1]);try{cp.execSync(`node --check ${f}`,{stdio:'pipe'})}catch(e){bad++;console.log(String(e.stderr).slice(0,400))}}
console.log('scripts',i,'bad',bad);process.exit(bad?1:0);
