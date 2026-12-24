(0,eval)(require('fs').readFileSync(__dirname+'/../hashing.js','utf8'));(0,eval)(require('fs').readFileSync(__dirname+'/../vendor.js','utf8'));const fs=require('fs'),LESSONS=new Function('module',['lessons.js','roadmap.js','ways.js'].map(x=>fs.readFileSync(__dirname+'/../'+x,'utf8')).join('\n;')+';return LESSONS')();const {T,js,tsl}=HASHING;let bad=0,n=0;const J=JSON.stringify;
const more={obj:['a','zzz','banana'],sort:['3, 1','5, 5, 1','100, 20, 3, -4'],freq:['5','7, 7, 7','1, 2, 3'],seen:['1','1, 1','1, 2, 3'],group:['a','abc, cba, xyz','one, two'],prod:['1, 0','0, 0, 3','-1, 2, -3, 4']};
for(const x of T){for(const e of x.ex)if(!LESSONS.some(l=>l.id===e)){bad++;console.log('no lesson',e)}
 for(const t of x.input?[x.input[1],...(more[x.id]||[])]:[null]){const v=t===null?undefined:x.input[2](t),r=x.play(v);n++;for(const f of r.F)if(!(f.l>=0&&f.l<x.code.length)||!f.note){bad++;console.log('frame',x.id,f)}
  for(const [w,c] of[['js',x.code.map(js).join('\n')],['ts',VENDOR.strip(x.code.map(l=>tsl(x,l)).join('\n'))]])try{const out=new Function(x.arg||'_',c+(x.get?`\n;return ${x.get}`:''))(v);if(x.get&&J(out)!==J(r.out)){bad++;console.log(x.id,w,t,J(out),J(r.out))}}catch(e){bad++;console.log(x.id,w,e.message)}}}
for(const [id,s] of[['seen','a, b'],['seen',''],['obj','He'],['prod','1'],['group','toolongword'],['sort','1.5, 2']])try{T.find(x=>x.id===id).input[2](s);bad++;console.log('accepted',id,s)}catch(e){}
console.log('ran',n,'inputs, bad',bad);
process.exitCode=bad?1:0;
