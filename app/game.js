const PRIZE=[1000,3000,5000,10000,30000,50000,100000,200000,500000,1000000],half=()=>Math.round(G.won/2),nt=n=>'NT$ '+n.toLocaleString('en-US');
const tube=new Tube('yt');let G=null,used=new Set();
const say=(t,ms=0)=>{const e=$('#say');clearTimeout(say.t);if(!t)return e.classList.remove('on');e.textContent=t;e.classList.add('on');if(ms)say.t=setTimeout(()=>e.classList.remove('on'),ms)};
const mood=(m,side)=>{const h=$('#host');h.className=[m||'',side?'side':''].join(' ').trim()};
const one=a=>a[rnd(a.length)];
function home(){Ed.leave?.();$('#game').hidden=true;$('#modal').hidden=true;const v=$('#view');v.hidden=false;const n=DB.songs.filter(ready).length;
 v.innerHTML=`<div class="home"><div><h1>百萬<br>大歌喵</h1><p>音樂一停，換你接唱下一句。連過 10 關，把一百萬帶回家。答錯剩一半獎金，也可以見好就收。</p><div class="acts"><button class="btn big" id="go">挑戰一百萬</button><button class="btn big milk" id="free">自由練唱</button><button class="btn big milk" id="rk">排行榜</button><button class="btn big ghost" id="ed">編輯歌單</button><button class="btn big ghost" id="fs">全螢幕</button></div><p class="note" id="stat">${n} 首歌可以出題</p><p class="note ver">${verText()}</p></div><div class="sit">${CMOS_SIT}</div></div>`;
 $('#go').onclick=askName;$('#rk').onclick=()=>board();$('#free').onclick=freeSetup;$('#ed').onclick=()=>Ed.open();$('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})}
const shut=on=>{$('#shutter').classList.toggle('up',!on);mood('sing',!on)};
function dlg(h){const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="dlg" role="dialog" aria-modal="true">${h}</div>`;const b=$('.btn',m);b?.focus();return m}
function closeDlg(){$('#modal').hidden=true}
// ---- 玩家與排行榜 ----  存在這台裝置
const people=()=>Object.entries(DB.scores||{}).map(([n,s])=>({n,...s}));
function askName(){const known=people().sort((a,b)=>b.last-a.last).slice(0,8);
 dlg(`<h2>誰要上台？</h2><form id="nf"><input id="nm" maxlength="10" autocomplete="off" aria-label="名字或暱稱" placeholder="輸入名字或暱稱" value="${esc(DB.player||'')}"><button class="btn">上台</button></form>${known.length?`<p>或直接點名字</p><div class="row names">${known.map((x,i)=>`<button class="btn sm milk" data-i="${i}">${esc(x.n)}</button>`).join('')}</div>`:''}${Store.board?'<p class="pub">名字和成績會出現在「全部玩家」排行榜，建議用暱稱</p>':''}<div class="row" style="margin-top:18px"><button class="btn ghost" id="nc">取消</button></div>`);
 const go=n=>{n=n.trim().replace(/\s+/g,' ');if(!n)return toast('先輸入名字');DB.player=n;save();closeDlg();startMillion()};const i=$('#nm');i.focus();i.select();
 $('#nf').onsubmit=e=>{e.preventDefault();go(i.value)};$$('.names button').forEach(b=>b.onclick=()=>go(known[+b.dataset.i].n));$('#nc').onclick=closeDlg}
function record(sum,k){const n=DB.player||'無名歌手';DB.scores=DB.scores||{};const s=Object.prototype.hasOwnProperty.call(DB.scores,n)?DB.scores[n]:{total:0,best:0,games:0,top:0};const nb=sum>s.best;s.total+=sum;s.best=Math.max(s.best,sum);s.games++;s.top=Math.max(s.top,k);s.last=Date.now();DB.scores[n]=s;if(Store.board)(DB.up=DB.up||[]).push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,10),n,sum,k});save();upload();return{n,...s,nb}}
// 全部玩家排行榜：成績傳到試算表；沒網路時先留著，下次再傳
let upping,upWait,upN=0;const upSay=t=>{const e=$('#ups');if(e)e.textContent=t};
function upload(){if(!Store.board||!DB.up?.length)return Promise.resolve();clearTimeout(upWait);return upping=upping||(async()=>{let ok=false;upSay('成績上傳中……');try{while(DB.up.length){const runs=DB.up.slice(0,20),r=await(await fetch(Store.board,{method:'POST',body:JSON.stringify({runs}),signal:AbortSignal.timeout?.(45000)})).json();if(!r.ok)break;const ids=new Set(runs.map(x=>x.id));DB.up=DB.up.filter(x=>!ids.has(x.id));save()}ok=!DB.up.length}catch(e){}finally{upping=null}
 if(ok){upN=0;upSay('成績已上傳到「全部玩家」排行榜')}else{upSay('網路有點慢，成績先存在這台，會自動補傳');upWait=setTimeout(upload,[5,15,30,60][Math.min(upN++,3)]*1000)}})()}
addEventListener('online',()=>upload());document.addEventListener('visibilitychange',()=>{if(!document.hidden)upload()});
async function worldTop(by){const r=await(await fetch(Store.board,{signal:AbortSignal.timeout?.(20000)})).json();if(!r.ok)throw 0;return{players:r.players,top:(r[by]||[]).map(x=>({n:String(x.n),total:+x.total||0,best:+x.best||0,games:+x.games||0,top:+x.top||0}))}}
let boardAt='all';
const rankList=(top,by)=>top.length?`<ol class="rank">${top.map((x,i)=>`<li class="${x.n===DB.player?'me':''}"><i>${i+1}</i><b>${esc(x.n)}</b><small>玩 ${x.games} 次，最遠過 ${x.top} 關</small><em>${nt(x[by])}</em></li>`).join('')}</ol>`:'<p>還沒有人上榜，去挑戰第一個吧！</p>';
async function board(by='best',back){const all=!!Store.board&&boardAt==='all',top=all?[]:people().sort((a,b)=>b[by]-a[by]||b.games-a.games).slice(0,10);
 dlg(`<div class="peekhead">${CMOS_HEAD}</div><h2>排行榜</h2>${Store.board?`<div class="tabs who"><button data-at="all" aria-pressed="${all}">全部玩家</button><button data-at="me" aria-pressed="${!all}">這台裝置</button></div>`:''}<div class="tabs by"><button data-by="best" aria-pressed="${by==='best'}">單次最高</button><button data-by="total" aria-pressed="${by==='total'}">累積獎金</button></div><div id="rkl">${all?'<p>讀取中……</p>':rankList(top,by)}</div><div class="row"><button class="btn" id="bx">關閉</button>${top.length?'<button class="btn ghost" id="bz">清空這台的排行榜</button>':''}</div>`);
 const box=$('#rkl');$$('.dlg .by button').forEach(b=>b.onclick=()=>board(b.dataset.by,back));$$('.dlg .who button').forEach(b=>b.onclick=()=>{boardAt=b.dataset.at;board(by,back)});$('#bx').onclick=()=>back?back():closeDlg();
 if($('#bz'))$('#bz').onclick=()=>{dlg('<h2>清空這台的排行榜？</h2><p>這台裝置上的累積和單次獎金都會歸零，不能復原。</p><div class="row"><button class="btn" id="z0">不要清</button><button class="btn red" id="z1">清空</button></div>');$('#z0').onclick=()=>board(by,back);$('#z1').onclick=()=>{DB.scores={};save();board(by,back)}};
 if(all){try{await Promise.race([upload(),sleep(6000)]);const w=await worldTop(by);if(box.isConnected)box.innerHTML=rankList(w.top,by)+(w.players>w.top.length?`<p>共 ${w.players} 人玩過</p>`:'')+(DB.up?.length?`<p class="pub">這台還有 ${DB.up.length} 場正在補傳</p>`:'')}catch(e){if(box.isConnected)box.innerHTML='<p>現在讀不到全部玩家的成績，等一下再試，或先看「這台裝置」。</p>'}}}
function startMillion(){const pool=DB.songs.filter(ready);if(!pool.length)return toast('歌單裡還沒有能出題的歌');begin({mode:'m',songs:Array(10).fill(null),sung:new Set,help:{slot:1,pick:1}})}
function freeSetup(){const pool=DB.songs.filter(ready);if(!pool.length)return toast('歌單裡還沒有能出題的歌');
 const m=dlg(`<h2>自由練唱</h2><p>勾選要練的歌，答錯也能繼續，不計獎金。</p><div class="row"><button class="btn sm milk" id="all">全選</button><button class="btn sm milk" id="none">全不選</button><label>題數 <select id="cnt"><option>5</option><option selected>10</option><option>20</option></select></label><label>難度 <select id="lv"><option value="2">短句</option><option value="5" selected>中等</option><option value="9">長句</option></select></label></div><div class="setlist">${pool.map(s=>`<label><input type="checkbox" value="${esc(s.id)}" checked><span>${esc(s.title)}<br><small>${esc(s.artist)}</small></span></label>`).join('')}</div><div class="row"><button class="btn" id="ok">開始</button><button class="btn ghost" id="no">取消</button></div>`);
 const cb=$$('input',m);$('#all').onclick=()=>cb.forEach(x=>x.checked=true);$('#none').onclick=()=>cb.forEach(x=>x.checked=false);$('#no').onclick=closeDlg;
 $('#ok').onclick=()=>{const S=pool.filter(s=>cb.some(x=>x.checked&&x.value===s.id));if(!S.length)return toast('至少選一首');const n=+$('#cnt').value,lv=+$('#lv').value;let q=[];while(q.length<n)q=q.concat(shuffle(S));begin({mode:'f',songs:q.slice(0,n),lv,help:{slot:3,pick:3}})}}
function begin(o){closeDlg();G=Object.assign({k:0,won:0,right:0,id:Symbol()},o);$('#view').hidden=true;$('#game').hidden=false;$('#ladder').hidden=o.mode!=='m';$('#stage').classList.toggle('solo',o.mode!=='m');$('#host').innerHTML=CMOS_SIT;next()}
function next(){G.mode==='m'?chooseCat():round()}
const topBar=()=>`<div class="top"><button class="btn ghost" id="q2">離開</button><b>第 ${G.k+1} 關　${nt(PRIZE[G.k])}</b><i>目前 ${nt(G.won)}</i></div>`;
// CMOS 從機台後面探頭
const peek=t=>`<div class="peek"><div class="ph">${CMOS_HEAD}</div><div class="pp">${CMOS_PAWS}</div><p>${esc(t)}</p></div>`;
// 開局排好 10 個分類，選過的蓋上貓掌印，剩下的留在原位
// 記住最近唱過、出現過的歌和考過的句子，下一局優先給沒玩過的
const hist=()=>DB.hist=Object.assign({n:0,s:{},v:{},q:{},c:{}},DB.hist);
const ago=(m,k,span)=>k in m?Math.min(1,Math.max(0,hist().n-m[k])/span):1;
function draw3(L,w,n){const A=[...L],o=[];while(A.length&&o.length<n){let r=Math.random()*A.reduce((t,x)=>t+w(x),0),i=0;while(i<A.length-1&&(r-=w(A[i]))>0)i++;o.push(...A.splice(i,1))}return o}
let popular=new Map;const songW=s=>{const h=hist();return(.004+ago(h.s,s.id,45)**3)*(.05+ago(h.v,s.id,14)**2)/(popular.get(s.id)||1)};
function makeCats(){const h=hist(),A=categories();popular=new Map;for(const c of A)for(const s of c.s)popular.set(s.id,(popular.get(s.id)||0)+1);
 const pickd=shuffle(A.filter(x=>x.mine)).slice(0,10),rest=A.filter(x=>!x.mine),got=new Set(pickd.length>3?[]:pickd.flatMap(c=>c.s.length>12?[]:c.s.map(s=>s.id)));
 while(pickd.length<10&&rest.length){const c=draw3(rest,x=>{const fresh=x.s.filter(s=>!got.has(s.id)).reduce((t,s)=>t+ago(h.s,s.id,45),0);return(.02+Math.min(fresh,9))*(.1+ago(h.c,x.n,25))},1)[0];rest.splice(rest.indexOf(c),1);pickd.push(c);if(c.s.length<=12)c.s.forEach(s=>got.add(s.id))}
 const c=shuffle(pickd);return c.length?c:[{n:'全部的歌',s:DB.songs.filter(ready)}]}
function chooseCat(){tube.cancel();drawLadder();G.phase='cat';if(!G.cats||G.cats.every(x=>x.done))G.cats=makeCats();const c=G.cats,left=c.filter(x=>!x.done).length;
 const e=$('#pickup');e.hidden=false;e.innerHTML=topBar()+`<div class="book">${peek(left===c.length?'想唱哪一類？點一格！':left===1?'最後一格了喵！':one([`還剩 ${left} 格，選吧！`,'唱得不錯喔，再來！','這次換哪一類？']))}<h2>想唱哪一類？</h2><div class="cats">${c.map((x,i)=>`<button class="cat ${x.done?'done':''}" ${x.done?'disabled':''} data-key="${(i+1)%10}" style="--c:${['#c3272b','#2f6f9e','#3f7d3a','#8a4a9e','#b0480f'][(i>>1)%5]}"><span>${x.done?CMOS_PRINT:i+1}</span><b>${esc(x.n)}${x.done?`<small>唱過〈${esc(x.done)}〉</small>`:''}</b></button>`).join('')}</div></div>`;
 $('#q2').onclick=()=>$('#quit').click();$$('.cat').forEach((b,i)=>{if(!c[i].done)b.onclick=()=>{Snd.tick();chooseSong(c[i])}});$('.cat:not(.done)').focus()}
function chooseSong(c){G.phase='song';if(!c.three||c.three.some(s=>G.sung.has(s.id))){const f=draw3(c.s.filter(s=>!G.sung.has(s.id)),songW,3),old=shuffle(c.s.filter(s=>G.sung.has(s.id)));c.three=f.concat(old).slice(0,3);const h=hist();c.three.forEach(s=>h.v[s.id]=h.n)}const S=c.three;S.forEach(loadLyric);const col=['#e8842c','#4fb7ae','#c9578c'],md=['','happy','sleep'];
 const e=$('#pickup');e.innerHTML=topBar()+`<div class="discs"><h2>${esc(c.n)}，挑一首</h2><div class="d3">${peek(one(['我想聽這張！','挑你最熟的喔。','這三張我都會唱喵。']))}${S.map((s,i)=>`<button class="disc" data-key="${i+1}" style="--c:${col[i]}"><div class="lp"><div class="lb ${md[i]}">${CMOS_HEAD}</div></div><strong>${esc(s.title)}</strong><small>${esc(s.artist)}${s.year?'，'+(s.about?'約 ':'')+s.year:''}${G.sung.has(s.id)?'（換一句考）':''}</small></button>`).join('')}</div><div class="row" style="margin-top:18px"><button class="btn sm milk" id="bk">換個分類</button></div></div>`;
 $('#q2').onclick=()=>$('#quit').click();$('#bk').onclick=chooseCat;$$('.disc').forEach((b,i)=>b.onclick=()=>{Snd.tick();c.done=S[i].title;hist().c[c.n]=hist().n;G.songs[G.k]=S[i];round()});$('.disc').focus()}
addEventListener('keydown',e=>{if(!$('#pickup').hidden&&$('#modal').hidden&&/^\d$/.test(e.key))$(`#pickup [data-key="${e.key}"]`)?.click()});

function drawLadder(){$('#ladder').innerHTML=PRIZE.map((p,i)=>`<div class="rung ${i<G.k?'done':i===G.k?'cur':''}"><small>${i+1}</small>${p.toLocaleString('en-US')}</div>`).join('');$('#money').textContent=G.mode==='m'?'目前 '+nt(G.won):`答對 ${G.right} 題`}
const boxes=(q,marks)=>{if(marks)return marks.map(m=>`<span class="box ${m.r}">${esc(m.c)}</span>`).join('');return [...Judge.clean(q.ans.split('|')[0])].map((c,i)=>`<span class="box ${G.hint.has(i)?'hint':''}">${G.hint.has(i)?esc(c):''}</span>`).join('')};
function showLines(t){timeline(t);const q=G.q;let j=-1;q.lines.forEach((l,i)=>{if(t>=l.t-.05)j=i});const key=j;const cur=q.lines[Math.max(0,j)],nx=q.lines[Math.max(0,j)+1];const txt=disp(cur.s),end=nx?nx.t:q.stop,span=Math.min(end-cur.t,Math.max(nchar(txt)*.62,3)),p=j<0?0:Math.max(0,Math.min(1,(t-cur.t)/span)),k=Math.round([...txt].length*p);
 const h=`<div class="ly"><span class="sung">${esc([...txt].slice(0,k).join(''))}</span>${esc([...txt].slice(k).join(''))}</div>`+(nx?`<div class="ly dim">${esc(disp(nx.s))}</div>`:`<div class="ly dim">下一句換你唱（${q.n} 個字）</div>`);if(showLines.h!==h){showLines.h=h;$('#lyric').innerHTML=h}}
// 時間軸：目前秒數、播放範圍、題目位置
const mmss=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function timeline(t){const q=G?.q;if(!q)return;const last=G.song.lines[G.song.lines.length-1]?.t||0,d=Math.max(tube.id===G.song.yt&&tube.p?.getDuration?.()||0,last+5,q.end),pc=x=>Math.max(0,Math.min(100,x/d*100)).toFixed(2)+'%',part=q.stop/d<.34?'前段':q.stop/d<.67?'中段':'後段';
 let e=$('#tl');if(!e.firstChild||e.dataset.k!==G.song.id+q.i){e.dataset.k=G.song.id+q.i;e.innerHTML=`<b id="tn"></b><div class="bar"><i id="tr"></i><i id="tp"></i><span id="tq">${CMOS_PRINT}</span></div><small id="tt"></small>`}
 $('#tn').textContent=mmss(t);$('#tr').style.cssText=`left:${pc(q.start)};width:calc(${pc(Math.min(t,q.stop))} - ${pc(q.start)})`;$('#tp').style.left=pc(t);$('#tq').style.left=pc(q.stop);$('#tt').textContent=`題目在 ${mmss(q.stop)}（${part}），全長 ${mmss(d)}`}
function showBlank(){timeline(G.q.stop);const q=G.q;showLines.h='';$('#lyric').innerHTML=`${q.lines.slice(-2).map(l=>`<div class="ly dim">${esc(disp(l.s))}</div>`).join('')}<div class="boxes">${boxes(q)}</div>`}
async function round(){noHelps();asking(false);G.m=null;$('#pickup').hidden=true;const g=G,lv=G.mode==='m'?G.k+1:G.lv;G.song=G.songs[G.k];
 if(!G.song.lines?.length){const s=G.song;G.phase='load';drawLadder();$('#card').innerHTML=`${esc(s.title)}<small>${esc(s.artist)}</small>`;shut(true);say('');$('#tl').innerHTML='';$('#lyric').innerHTML='<div class="ly dim">CMOS 正在翻歌本……</div>';$('#panel').innerHTML='';$('#now').textContent='';const ok=await loadLyric(s);if(G!==g||G.song!==s||G.phase!=='load')return;if(!ok||!questions(s).length)return broken(true);save()}
 const nx=G.songs[G.k+1];if(nx)loadLyric(nx);G.sung?.add(G.song.id);{const h=hist(),id=G.song.id,Q=h.q[id]=h.q[id]||[];G.q=pick(G.song,lv,new Set([...used,...Q.map(i=>id+':'+i)]));used.add(id+':'+G.q.i);h.n++;h.s[id]=h.n;h.q[id]=[...Q.filter(i=>i!==G.q.i),G.q.i].slice(-8);save()}G.hint=new Set;G.phase='play';G.draft='';G.picks={};G.tiles=null;G.c3=null;drawLadder();
 const s=G.song;$('#now').textContent=G.mode==='m'?`${DB.player&&!phone()?DB.player+'　':''}第 ${G.k+1} 關　${nt(PRIZE[G.k])}`:`第 ${G.k+1} 題，共 ${G.songs.length} 題`;
 $('#card').innerHTML=`${esc(s.title)}<small>${esc(s.artist)}</small>`;const ca=coverAt(s,G.q);let shown=null;const cov=t=>{const on=t>=ca;if(on!==shown){shown=on;shut(on);if(on)say('等一下換你，字幕我先擋住！',2500)}};cov(0);say(one(['仔細聽，等一下換你！','這首會吧？','準備好，音樂要來了！']),4200);
 $('#panel').innerHTML=`<div class="row"><span>音樂停下後，接著唱下一句</span></div>`;showLines.h='';showLines(0);
 const r=await tube.play(s.yt,G.q.start,G.q.stop-lead0(),t=>{if(G===g){showLines(t);cov(t)}});if(G!==g||r==='cancel')return;if(r==='err')return broken();shut(s.cap!=='none');Snd.stop();ask()}
function broken(noText){G.phase='err';const c=tube.err;mood('mad');say('');$('#lyric').innerHTML=`<div class="ly dim">〈${esc(G.song.title)}〉的${noText?'歌詞抓不到':'影片播不出來'}</div>`;
 $('#panel').innerHTML=`<div>${noText?'歌詞庫沒有回應，可能是網路問題。':[101,150].includes(c)?'影片擁有者不開放嵌入，請到歌單換一個連結。':c===100?'影片已經下架，請到歌單換一個連結。':'可能是網路問題，或影片還沒載入。'}</div><div class="row"><button class="btn" id="re">再試一次</button><button class="btn milk" id="sw">換一首</button></div>`;
 $('#re').onclick=()=>{tube.id=null;round()};$('#sw').onclick=()=>{const bad=G.song,p=shuffle(DB.songs.filter(s=>ready(s)&&s!==bad));if(!p.length)return toast('沒有別首可以換了');const later=G.songs.slice(G.k+1);G.songs[G.k]=p.find(s=>!G.songs.includes(s))||p[0];for(let i=G.k+1;i<G.songs.length;i++)if(G.songs[i]===bad)G.songs[i]=one(p);tube.id=null;round()}}
tube.onwait=()=>{if(G&&G.phase==='play'){shut(false);say('點一下電視畫面，就會開始播。')}};
const canSing=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
const MODES={sing:'用唱的',pick:'選字',type:'打字'};
// 每一題都先出「打字」，要用選字或用唱的再自己按
const phone=()=>matchMedia('(pointer:coarse) and (max-width:900px)').matches;
const mode0=()=>'type';
const setMode=k=>{G.m=k};
const asking=on=>$('#stage').classList.toggle('ask',on);
let rec=null;function stopRec(){if(rec){const r=rec;rec=null;try{r.abort()}catch(e){}}}
function ask(){if(G.c3)return G.phase='ask',mood('',G.song.cap==='none'),pick3();stopRec();G.phase='ask';mood('',G.song.cap==='none');say(one(['換你唱！','下一句是？','喵？忘詞了嗎？']));showBlank();const h=G.help;
 const m=G.m||mode0();asking(true);
 $('#panel').innerHTML=`<div id="body" class="row" style="flex-direction:column;width:100%"></div><div class="row"><button class="btn sm giveup" id="give">不會，放棄</button><div class="tabs" role="group" aria-label="作答方式">${Object.entries(MODES).map(([k,v])=>`<button data-m="${k}" aria-pressed="${k===m}">${v}</button>`).join('')}</div>${G.mode==='m'&&G.won?`<button class="btn sm ghost" id="take">帶 ${nt(G.won)} 離開</button>`:''}</div>`;
 $$('.tabs button').forEach(b=>b.onclick=()=>{const k=b.dataset.m;if(k==='sing'&&!canSing())return toast('這個瀏覽器不能聽唱，請用 Chrome 或 Edge 打開');setMode(k);ask()});
 ({sing:askSing,pick:askPick,type:askType})[m]();
 helps();if($('#take'))$('#take').onclick=()=>finish('take');$('#give').onclick=giveUp}
// 提示列：在影片和歌詞中間
function helps(only){const h=G.help;$('#helps').innerHTML=(only?'':`<button class="help" id="h1" ${h.slot?'':'disabled'}><b>拉霸提示</b><small>剩 ${h.slot} 次</small></button><button class="help" id="h2" ${h.pick?'':'disabled'}><b>三選一</b><small>剩 ${h.pick} 次</small></button>`)+`<button class="help" id="h3"><b>再聽一次</b><small>不限次數</small></button>`;if(!only){$('#h1').onclick=slot;$('#h2').onclick=()=>{G.help.pick--;pick3()}}$('#h3').onclick=replay}
const noHelps=()=>{$('#helps').innerHTML=''};
function giveUp(){if(G.mode!=='m')return submit('');stopRec();const s=half();
 dlg(`<h2>真的不會嗎？</h2><p>放棄會公布答案，這局就結束，帶走${s?'目前獎金的一半 '+nt(s):'獎金 NT$ 0'}。${G.won>s?`<br>也可以不看答案，帶著 ${nt(G.won)} 離開。`:''}</p><div class="row"><button class="btn" id="g0">再想一下</button>${G.won>s?`<button class="btn milk" id="g1">帶 ${nt(G.won)} 離開</button>`:''}<button class="btn red" id="g2">放棄，看答案</button></div>`);
 $('#g0').onclick=closeDlg;if($('#g1'))$('#g1').onclick=()=>{closeDlg();finish('take')};$('#g2').onclick=()=>{closeDlg();submit('')}}
function askType(){$('#body').innerHTML=`<form id="af"><input id="ans" aria-label="輸入下一句歌詞" placeholder="輸入下一句，同音字也算對" autocomplete="off" spellcheck="false"><button class="btn">就是這句</button></form>`;const i=$('#ans');i.value=G.draft;i.focus();i.oninput=()=>G.draft=i.value;$('#af').onsubmit=e=>{e.preventDefault();if(!Judge.clean(i.value))return toast('先輸入歌詞');submit(i.value)}}
// 選字：正確的字混進干擾字，照順序點進格子
function mkTiles(){const q=G.q,A=[...Judge.clean(q.ans.split('|')[0])],chars=s=>[...Judge.clean(timed(s).map(l=>disp(l.s)).join(''))];
 const ok=c=>/\p{Script=Han}/u.test(c)&&A.every(a=>Judge.cost(a,c,G.song.lang)>=.9),extra=phone()?Math.ceil((A.length+(A.length<8?6:4))/7)*7-A.length:Math.min(12,Math.max(6,Math.round(A.length*.8)));
 const pool=[...new Set([...shuffle(chars(G.song)),...shuffle(DB.songs.flatMap(chars))])],add=[];for(const c of pool){if(add.length>=extra)break;if(ok(c))add.push(c)}G.tiles=shuffle(A.concat(add))}
function askPick(){if(!G.tiles)mkTiles();const A=[...Judge.clean(G.q.ans.split('|')[0])];
 for(const k in G.picks)if(G.hint.has(+k))delete G.picks[k];
 const draw=()=>{const used=new Set(Object.values(G.picks));for(const h of G.hint){let i=G.tiles.findIndex((c,j)=>c===A[h]&&!used.has(j));if(i>=0)used.add(i)}
  const at=A.findIndex((_,i)=>!G.hint.has(i)&&G.picks[i]==null);
  $('.boxes').innerHTML=A.map((c,i)=>G.hint.has(i)?`<span class="box hint">${esc(c)}</span>`:`<button class="box ${G.picks[i]!=null?'fill':''} ${i===at?'at':''}" data-p="${i}" aria-label="第 ${i+1} 格">${G.picks[i]!=null?esc(G.tiles[G.picks[i]]):''}</button>`).join('');
  $('#body').innerHTML=`<div class="tiles">${G.tiles.map((c,i)=>`<button class="tile" data-i="${i}" ${used.has(i)?'disabled':''}>${esc(c)}</button>`).join('')}</div><div class="row"><button class="btn sm milk" id="clr">清掉重選</button><button class="btn" id="ok" ${at<0?'':'disabled'}>就是這句</button></div>`;
  $$('.boxes button').forEach(b=>b.onclick=()=>{delete G.picks[b.dataset.p];draw()});
  $$('.tile').forEach(b=>b.onclick=()=>{if(at<0)return;G.picks[at]=+b.dataset.i;Snd.tick();draw()});
  $('#clr').onclick=()=>{G.picks={};draw()};$('#ok').onclick=()=>submit(A.map((c,i)=>G.hint.has(i)?c:G.tiles[G.picks[i]]).join(''))};draw()}
// 用唱的：瀏覽器語音辨識，邊唱邊出字；過門檻就自動送出
function askSing(){const g=G;$('#body').innerHTML=`<div class="heard wait" id="hd">按紅色按鈕，唱出下一句</div><div class="row"><button class="btn micon" id="mic">開始唱</button><button class="btn" id="ok" disabled>就是這句</button></div>`;
 const hd=$('#hd'),mic=$('#mic'),ok=$('#ok');let text='';
 const idle=(t,w)=>{if(!mic.isConnected)return;mic.classList.remove('live');mic.textContent='再唱一次';hd.textContent=t;hd.classList.toggle('wait',!!w);ok.disabled=!text};
 const start=()=>{stopRec();text='';ok.disabled=true;const R=new(window.SpeechRecognition||window.webkitSpeechRecognition)();rec=R;R.lang=G.song.lang==='yue'?'yue-Hant-HK':'zh-TW';R.continuous=true;R.interimResults=true;R.maxAlternatives=5;
  mic.classList.add('live');mic.textContent='唱完了';hd.classList.add('wait');hd.textContent='請唱，正在聽';let quiet=null,err='';
  R.onresult=e=>{if(rec!==R)return;let full='',alts=[''];for(const x of e.results){full+=x[0].transcript;const n=[];for(const p of alts)for(const y of x)n.push(p+y.transcript);alts=n.slice(0,30)}
   text=S2T_IF(full);let best=null;for(const t of [full,...alts]){const j=Judge.judge(G.q.ans,t,G.song.lang,DB.set.pass,true);if(!best||j.score>best.score)best={score:j.score,pass:j.pass,t}}
   if(best.pass)text=S2T_IF(best.t);hd.textContent=text;hd.classList.remove('wait');clearTimeout(quiet);
   if(best.pass){const T=text;stopRec();mic.disabled=ok.disabled=true;setTimeout(()=>{if(G===g&&G.phase==='ask'&&mic.isConnected)submit(T,true)},700)}else quiet=setTimeout(()=>{try{R.stop()}catch(_){}},2600)};
  R.onerror=e=>{err=e.error};
  R.onend=()=>{clearTimeout(quiet);if(rec!==R)return;rec=null;if(text)return idle(text);idle({'not-allowed':'麥克風沒有開放，請按網址列旁的圖示允許','service-not-allowed':'麥克風沒有開放，請按網址列旁的圖示允許','audio-capture':'找不到麥克風，請接上後再試','network':'語音辨識需要網路，請檢查連線'}[err]||'沒聽到歌聲，靠近麥克風再唱一次',1)};
  try{R.start()}catch(e){rec=null;idle('麥克風打不開，請改用選字',1)}};
 mic.onclick=()=>{if(rec){try{rec.stop()}catch(e){}}else start()};ok.onclick=()=>submit(text,true);start()}
async function slot(){const g=G,q=G.q,N=[...Judge.clean(q.ans.split('|')[0])].length;stopRec();G.help.slot--;$$('#panel button,#helps button').forEach(b=>b.disabled=true);const n=Math.min(1+rnd(3),Math.max(1,N-G.hint.size-1));for(let i=0;i<12;i++){say(`提示 ${1+i%3} 個字`);Snd.tick();await sleep(60+i*14);if(G!==g)return}
 const left=shuffle([...Array(N).keys()].filter(i=>!G.hint.has(i))).slice(0,n);left.forEach(i=>G.hint.add(i));ask();say(`拉到 ${n} 個字！`)}
function pick3(){stopRec();asking(true);showBlank();const q=G.q,ans=q.ans.split('|')[0],c=G.c3=G.c3||shuffle([ans,...decoys(G.song,q)]);say('三句裡面只有一句是對的。');$('#panel').innerHTML=`<div class="row">${c.map((x,i)=>`<button class="btn milk choice" data-i="${i}">${esc(x)}</button>`).join('')}</div><div class="row"><button class="btn sm giveup" id="give">不會，放棄</button></div>`;helps(1);$('#give').onclick=giveUp;$$('.choice').forEach(b=>b.onclick=()=>submit(c[+b.dataset.i]))}
async function replay(){asking(false);const g=G,q=G.q;stopRec();noHelps();showBlank();const a=q.stop-q.start<=25?q.start:q.lines[Math.max(0,q.lines.length-3)].t-.3;$('#panel').innerHTML='<button class="btn milk" id="skip">不聽了，直接作答</button>';$('#skip').onclick=()=>{tube.cancel();shut(G.song.cap!=='none');ask()};say('');const ca=coverAt(G.song,q);const r=await tube.play(G.song.yt,a,q.stop-lead0(),t=>{if(G===g){showLines(t);shut(t>=ca)}});if(G!==g||r==='cancel')return;if(r==='err')return broken();shut(G.song.cap!=='none');Snd.stop();ask()}
function submit(v,sung){stopRec();noHelps();const r=Judge.judge(G.q.ans,v,G.song.lang,DB.set.pass,sung);G.phase='res';result(r,v)}
function result(r,v,forced){asking(false);const ok=r.pass||forced,q=G.q;if(ok){Snd.win();mood('happy',1);say(forced?'好啦，算你對。':r.score===1?'一字不差！':one(['過關！','過了喵！','可以喔！']))}else{Snd.lose();mood('mad',1);say(v?'唱錯了喵！':'答案在這裡。')}
 $('#shutter').classList.add('up');const kinds=new Set(r.marks.map(m=>m.r));
 $('#lyric').innerHTML=`<div class="boxes">${boxes(q,r.marks)}</div><div class="legend">${v?`<span>你的答案：${esc(v)}</span><span>相符 ${Math.round(r.score*100)}%</span>`:''}${kinds.has('same')?'<b style="color:var(--same)">同音，算對</b>':''}${kinds.has('near')?'<b style="color:var(--near)">音不完全對，算錯半個字</b>':''}</div>`;
 const g=G;tube.play(G.song.yt,Math.max(0,q.stop-lead0()),q.end,t=>{if(G===g)timeline(t)});
 const p=$('#panel');
 if(ok){let cut=0;if(G.mode==='m'){cut=forced?0:Math.round(PRIZE[G.k]*r.cut/10)*10;G.fine=(G.fine||0)+cut;G.won=PRIZE[G.k]-G.fine}G.right++;G.k++;drawLadder();const last=G.k>=G.songs.length;
  if(last)p.innerHTML=`<div class="row"><button class="btn big" id="nx">看結果</button></div>`;
  else p.innerHTML=`<div class="row"><button class="btn big" id="nx">${G.mode==='m'?`挑戰 ${nt(PRIZE[G.k])}`:'下一題'}</button>${G.mode==='m'?`<button class="btn milk" id="tk">帶 ${nt(G.won)} 離開</button>`:''}</div>`;
  if(G.mode==='m'){const say2=()=>{$('#cut')?.remove();$('#lyric').insertAdjacentHTML('beforeend',`<div id="cut" class="${cut?'':'full'}">${cut?`過關！錯字扣 <b>${nt(cut)}</b>，目前 ${nt(G.won)}`:`全額入帳，目前 ${nt(G.won)}`}</div>`)};say2();
   if(cut){p.querySelector('.row').insertAdjacentHTML('beforeend','<button class="btn sm ghost" id="nocut">沒唱錯，不要扣</button>');$('#nocut').onclick=()=>{G.fine-=cut;G.won+=cut;cut=0;say2();drawLadder();$('#nocut').remove();if($('#tk'))$('#tk').textContent=`帶 ${nt(G.won)} 離開`}}}
  $('#nx').onclick=()=>{tube.cancel();last?finish('all'):next()};if($('#tk'))$('#tk').onclick=()=>finish('take')}
 else{p.innerHTML=`<div class="row">${v?'<button class="btn milk" id="ov">算我對</button>':''}<button class="btn" id="nx">${G.mode==='m'?'看結果':G.k+1>=G.songs.length?'看結果':'下一題'}</button></div>`;
  if($('#ov'))$('#ov').onclick=()=>result(r,v,true);$('#nx').onclick=()=>{tube.cancel();if(G.mode==='m')return finish('lose');G.k++;G.k>=G.songs.length?finish('all'):round()}}
 p.querySelector('.row').insertAdjacentHTML('beforeend','<button class="btn sm milk" id="rh">再聽這段</button>');p.insertAdjacentHTML('beforeend','<div class="row tune"><span>剛才停得</span><button class="btn sm ghost" data-d="0.2">太早</button><button class="btn sm ghost" data-d="0">剛好</button><button class="btn sm ghost" data-d="-0.2">太晚</button></div>');
 {const song=G.song;$$('.tune button').forEach(b=>b.onclick=()=>{const d=+b.dataset.d;if(d){song.lines.forEach(l=>{if(l.t!=null)l.t=+Math.max(0,l.t+d).toFixed(2)});save()}$('.tune').innerHTML=`<span>${d?`〈${esc(song.title)}〉整首已${d>0?'延後':'提早'} 0.2 秒，下次就會套用`:'收到，這首不用調'}</span>`})}
 $('#rh').onclick=()=>tube.play(G.song.yt,q.lines[q.lines.length-1].t-.3,q.end,()=>{});
 $('#nx').focus()}
function finish(how){stopRec();tube.cancel();const m=G.mode==='m';let sum=G.won;if(m&&how==='lose')sum=half();
 const mode=G.mode,ttl=!m?`答對 ${G.right} 題，共 ${G.songs.length} 題`:how==='all'?(sum>=1e6?'一百萬到手！':'十關全過！'):how==='take'?'見好就收':sum?'帶走一半獎金':'下次再來';
 const me=m?record(sum,G.k):null;if(m&&how==='all')Snd.win();const win=!m||sum>0;
 dlg(`${win?`<div class="happy">${CMOS_SIT}</div>`:CMOS_FLOP}<h2>${ttl}</h2>${m?`<div class="sum">${nt(sum)}</div><p>${how==='lose'?`停在第 ${G.k+1} 關〈${esc(G.song.title)}〉`:`唱過 ${G.k} 關`}</p><div class="me2"><span><small>${esc(me.n)} 累積</small>${nt(me.total)}</span><span><small>單次最高${me.nb?'，新紀錄！':''}</small>${nt(me.best)}</span></div>${Store.board?'<p id="ups" class="pub">成績上傳中……</p>':''}`:''}<div class="row"><button class="btn" id="ag">再玩一次</button>${m?'<button class="btn milk" id="nxp">換人上台</button><button class="btn milk" id="rk2">排行榜</button>':''}<button class="btn ghost" id="hm">回首頁</button></div>`);
 const o=G;G=null;if(m){$('#nxp').onclick=()=>{home();askName()};$('#rk2').onclick=()=>{home();board('best')}}$('#ag').onclick=()=>{closeDlg();mode==='m'?startMillion():(home(),freeSetup())};$('#hm').onclick=home}
$('#quit').onclick=()=>{if(!G)return home();const m=dlg(`<h2>要離開這一局嗎？</h2><p>離開後這局的進度不會保留。</p><div class="row"><button class="btn" id="st">繼續玩</button><button class="btn red" id="lv">離開</button></div>`);$('#st').onclick=closeDlg;$('#lv').onclick=()=>{stopRec();$('#pickup').hidden=true;G=null;tube.cancel();home()}};
// 瀏覽器常留著舊檔：開頁和回到首頁時問一下網站有沒有新版，有就換成新版
const VER=(document.querySelector('script[src*="game.js"]')?.src.match(/v=(\d+)/)||[])[1];
const verText=()=>{if(!VER)return '';const d=new Date(VER*1000),z=n=>String(n).padStart(2,'0');return `　版本 ${d.getMonth()+1}/${d.getDate()} ${z(d.getHours())}:${z(d.getMinutes())}`};
async function fresh(){if(!VER)return;try{const h=await (await fetch('index.html?t='+Date.now(),{cache:'no-store'})).text(),n=(h.match(/game\.js\?v=(\d+)/)||[])[1];if(n&&+n>+VER&&!G&&$('#stat')&&$('#modal').hidden&&!location.search.includes('r='+n))location.replace(location.pathname+'?r='+n)}catch(e){}}
addEventListener('visibilitychange',()=>{if(!document.hidden)fresh()});
async function boot(){$('#view').innerHTML='<div class="home"><h1>開店中</h1></div>';try{await Store.load()}catch(e){$('#view').innerHTML='<div class="home"><div><h1>打不開歌單</h1><p>請用資料夾裡的「開始遊戲.bat」啟動，不要直接點開 index.html。</p></div></div>';return}
 home();fresh();fetchRest();upload()}
addEventListener('DOMContentLoaded',boot);
