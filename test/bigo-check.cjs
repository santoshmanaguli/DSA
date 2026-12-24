(0,eval)(require('fs').readFileSync(__dirname+'/../bigo.js','utf8'));const fs=require('fs'),LESSONS=new Function('module',['lessons.js','roadmap.js','ways.js'].map(x=>fs.readFileSync(__dirname+'/../'+x,'utf8')).join('\n;')+';return LESSONS')();const {TIME,SPACE,js,ts,QUIZ}=BIGO;let bad=0,n0=0;const util=require('util');(0,eval)(require('fs').readFileSync(__dirname+'/../vendor.js','utf8'));
for(const [K,L] of[['time',TIME],['space',SPACE]])for(const x of L){for(const e of x.ex)if(!LESSONS.some(l=>l.id===e)){bad++;console.log('no lesson',e)}
 const J=x.code.map(js).join('\n'),T=VENDOR.strip(x.code.map(ts).join('\n'));for(const [w,c] of[['js',J],['ts',T]])try{new Function(c)}catch(e){bad++;console.log(K,x.k,w,e.message)}
 for(let n=1;n<=x.max;n++){if(x.pow&&!Number.isInteger(Math.log2(n)))continue;if(x.pow&&n<2)continue;n0++;let c=0;x.run(n,()=>c++);const cells=x.rows(n).flatMap(r=>r.cells).filter(q=>q.t),t=new Set(cells.map(q=>q.t)),want=x.steps(n);const okc=t.size===want&&Math.max(...t)===want;if(c!==want||!okc){bad++;console.log(K,x.k,'n',n,'run',c,'formula',want,'picture',t.size)}x.now(1,n)}}
// the shown code itself, counted at the marked line
const real={'1':n=>`first(A)`,'log n':()=>`has(A,1e9)`,'n':()=>`sum(A)`,'n log n':()=>`sort(A)`,'n²':()=>`pairs(A)`,'2ⁿ':()=>`subsets(A)`,'n!':()=>`orders(A)`};
for(const x of TIME)for(const n of[2,4,x.max]){let code=x.code.map(js).map((l,i)=>i===x.hot&&!/countCall/.test(l)&&x.k!=='n log n'?'__c();'+l:l).join('\n').replace('out.push(','__c(),out.push(');let c=0;new Function('__c','countCall','check','A',code+';'+real[x.k]())(()=>c++,()=>c++,()=>{},Array.from({length:n},(_,i)=>i));if(c!==x.steps(n)){bad++;console.log('shown code',x.k,n,c,x.steps(n))}}
console.log('checked',n0,'pictures, bad',bad);
process.exitCode=bad?1:0;
