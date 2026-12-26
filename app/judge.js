// 寬鬆判定：字一樣、同音、常見異體都算對；讀音相近扣一點
(function(){
const GROUPS={
 all:['的得地底','你妳祢','他她它牠祂','著着','裡里裏','那哪','嗎嘛麼么','啊阿呀哪','台臺','沒没','群羣','峰峯','床牀','吃喫','佈布','份分','象像','做作','於于','只祇隻','回迴','週周','了瞭','啦喇拉','哦喔噢'],
 nan:['袂未抹賣沒','佮甲合和跟','毋不唔呣嘸','予乎互給','欲要卜想','的ㄟ兮e个','佇在置惦','恁您你','閣擱個各再','遮這呷','遐那彼','啥蝦什','無嘸沒','攏隴都','看覓','汝你','伊依他她','咱阮我','誰啥','今金','愈越','著對','仔啊阿','叫教','講說','行走','目眼','囝子','查諸','爸爹','佗叨','免麥','若那','傷太','逐每'],
 yue:['嘅的','係是','唔不','佢他她','哋們','喺在','冇沒無','咗了','嚟來','睇看','俾畀比給','啲些','嗰那','咁這','乜什','點怎','邊哪','諗想','攞拿']
};
const maps={};
function vmap(lang){if(maps[lang])return maps[lang];const m={};[...GROUPS.all,...(GROUPS[lang]||[])].forEach((g,i)=>[...g].forEach(c=>(m[c]=m[c]||new Set()).add(i+(i>=GROUPS.all.length?lang:''))));return maps[lang]=m}
const KEEP=/[\p{L}\p{N}]/u;
function clean(s){return [...(s||'').normalize('NFKC').toLowerCase()].filter(c=>KEEP.test(c)).join('')}
function sound(c,lang){try{if(lang==='yue')return JP(c).map(x=>x.replace(/\d/g,''));return PY(c)}catch(e){return []}}
const fuzz=(p,lang)=>lang==='yue'?p.replace(/^n/,'l').replace(/^gw/,'g').replace(/^ng/,''):p.replace(/^([zcs])h/,'$1').replace(/^r/,'l').replace(/^n/,'l').replace(/^hu/,'f').replace(/([ie])ng$/,'$1n');
const isCJK=c=>/\p{Script=Han}/u.test(c);
// 0 相同 / 0.01 異體或同音同調 / 同音不同調：打字 0.5、用唱的 0.15 / 音近：0.7、0.4 / 1 錯
function cost(a,b,lang,sung){
 if(a===b)return 0;
 const m=vmap(lang);if(m[a]&&m[b])for(const g of m[a])if(m[b].has(g))return .01;
 if(!isCJK(a)||!isCJK(b))return 1;
 const A=sound(a,lang),B=sound(b,lang);
 if(A.some(x=>x&&B.includes(x))){if(lang==='yue')return .01;const p=PYT(a),q=PYT(b);return p.some(x=>q.includes(x))||p.concat(q).some(x=>/0$|[a-zü]$/.test(x))?.01:sung?.01:.5}
 const C=A.map(x=>fuzz(x,lang)),D=B.map(x=>fuzz(x,lang));
 return C.some(x=>x&&D.includes(x))?(sung?.4:.7):1;
}
function align(ans,inp,lang,sung){
 const a=[...clean(ans)],b=[...clean(inp)],n=a.length,m=b.length;
 const d=Array.from({length:n+1},()=>new Float64Array(m+1)),k=Array.from({length:n+1},()=>new Uint8Array(m+1));
 for(let i=1;i<=n;i++){d[i][0]=i;k[i][0]=1}for(let j=1;j<=m;j++){d[0][j]=j;k[0][j]=2}
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
  const s=d[i-1][j-1]+cost(a[i-1],b[j-1],lang,sung),u=d[i-1][j]+1,l=d[i][j-1]+1;
  d[i][j]=Math.min(s,u,l);k[i][j]=s<=u&&s<=l?0:u<=l?1:2}
 const marks=[];let i=n,j=m,extra=0;
 while(i||j){const q=k[i][j];if(q===0){const c=cost(a[i-1],b[j-1],lang,sung);marks.unshift({c:a[i-1],g:b[j-1],r:c===0?'ok':c<.1?'same':c<1?'near':'bad'});i--;j--}
  else if(q===1){marks.unshift({c:a[i-1],g:'',r:'bad'});i--}else{extra++;j--}}
 const score=n?Math.max(0,1-d[n][m]/n):0;
 if(score<.5)marks.forEach(m=>{if(m.r!=='ok')m.r='bad'}); // 整句沒對到一半，零星同音不算
 return{score,marks,extra};
}
// answer 可用 | 分隔多種寫法，取最高分
function judge(answer,input,lang,pass,sung){
 const conv=s=>{try{return lang==='yue'?s:S2T_IF(s)}catch(e){return s}};
 let best=null;for(const v of String(answer).split('|')){const r=align(v,conv(input),lang,sung);if(!best||r.score>best.score)best=r}
 const n=best.marks.filter(m=>m.c).length,loss=n*(1-best.score);
 // 標準（0.8）：每 5 個字可以錯 1 個字，4、5 個字的也可以錯 1 個；其他檔位看百分比
 const allow=pass===.8?Math.max(n>=4?1:.5,Math.floor(n/5)):n*(1-pass);
 best.pass=loss<=allow+n*.011;best.cut=best.score>.97?0:1-best.score;return best;
}
const SIMP=/[们说还这来时对开关风飞东车门问间听见灯谁树叶龙传归乡红电场爱泪梦过会给让尽头长岁轻伤别带几点远边实样气学声为乐脸双难寻离飘云欢乱团]/;
const SIMP_ONLY=/[们说还这来时对开关风飞东车门问间听见灯谁树龙传归乡红电场爱泪梦过会给让尽头长岁轻伤带几点远边实样气学声为乐脸双难寻离飘欢乱团]/;
window.S2T_IF=s=>SIMP_ONLY.test(s)?S2T(s):s;
window.Judge={judge,clean,cost};
})();
