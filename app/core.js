const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),rnd=n=>Math.floor(Math.random()*n),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const LANG={zh:'國語',nan:'台語',yue:'粵語'};
const KIND={'鄭智化':'m','齊豫':'f','王海玲':'f','鄭怡':'f','李建復':'m','施孝榮':'m','王夢麟':'m','木吉他合唱團':'g'};
const FOLK=new Set(['ganlanshu','wangle','yueqin','longde','guiren','yuzhong','sanchang','mumian']);
// 已確認字幕一次只出一句的影片
const ONE=new Set(['P1JUS4emI2s','75yBE-GL3Bs','LZb8fJZFhlo','Psk4Zf37aHs','pvVqV7thPVM','hS_q6A5yfSk','5npJJEuylhQ','Ey1aW7uASIg','eAKXYUJk7O4']);
// 什麼時候蓋住畫面：一次一句，停前 1.6 秒；多句或不確定，上一句開始前
const coverAt=(s,q)=>s.cap==='none'?Infinity:s.cap==='one'?q.stop-1.6:q.lines[q.lines.length-1].t-1;
let DB={songs:[],set:{pass:.8,vol:80}};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2800)}
const Store={
 async load(){let d=null;
  if(['localhost','127.0.0.1'].includes(location.hostname))try{const r=await fetch('/api/songs',{cache:'no-store'});if(r.ok){d=await r.json();this.local=true}}catch(e){}
  if(!d){ // 放在網站上：歌單從網站讀，個人設定和歌詞存在各自的瀏覽器
   const r=await fetch('data/songs.json',{cache:'no-cache'});if(!r.ok)throw Error('讀不到歌單');d=await r.json();
   let m=null;try{m=JSON.parse(localStorage.getItem('songs'))}catch(e){}
   if(m){const mine=new Map(m.songs.map(s=>[s.id,s])),gone=new Set(m.gone||[]);d.songs=d.songs.filter(s=>!gone.has(s.id)).map(s=>mine.get(s.id)?.yt?mine.get(s.id):s).concat(m.songs.filter(s=>!d.songs.some(x=>x.id===s.id)));d.set=m.set;d.seen=m.seen;d.scores=m.scores;d.player=m.player;d.up=m.up;d.hist=m.hist}
   this.site=d.songs.map(s=>s.id)}
  DB=Object.assign({songs:[],set:{}},d);
  // 歌單包：data/pack.json 裡的新歌自動加入；刪過的不會再出現，rev 變大才更新
  try{const r=await fetch('data/pack.json',{cache:'no-cache'});if(r.ok){const p=await r.json();DB.seen=DB.seen||{};let n=0;for(const s of p.songs){const v=s.rev||1,i=DB.songs.findIndex(x=>x.id===s.id||(x.title===s.title&&x.artist===s.artist));if((DB.seen[s.id]||0)>=v)continue;DB.seen[s.id]=v;n++;if(i<0)DB.songs.push(s);else if(v>1&&!(DB.songs[i].ed>(s.at||0)))DB.songs[i]=!s.lrclib&&DB.songs[i].lines?.length?{...s,lines:DB.songs[i].lines}:s}for(const id of p.remove||[]){const i=DB.songs.findIndex(s=>s.id===id);if(i>=0&&!DB.songs[i].lines?.length)DB.songs.splice(i,1);delete DB.seen[id]}this.added=n;this.themes=p.themes||{};this.fix=p.fix||{};this.board=p.board||'';
   for(const s of DB.songs){const y=p.years?.[s.id];if(y&&!s.year){s.year=Math.abs(y);if(y<0)s.about=true}}
   const old=DB.songs.filter(s=>s.tags?.includes('90 年代'));if(!DB.seen.t90&&p.years){DB.seen.t90=1;if(old.every(s=>['shuishou','xingxing'].includes(s.id)))old.forEach(s=>s.tags=s.tags.filter(t=>t!=='90 年代'))}}}catch(e){}
  if((d.set?.v||0)<3&&[undefined,.8,.85].includes(d.set?.pass))DB.set.pass=.8;DB.set=Object.assign({pass:.8,vol:80},DB.set,{v:3});for(const k of ['off','gone'])if(DB.set[k])DB.set[k]=DB.set[k].filter(n=>!OLDCAT.includes(n));if(DB.set.over)OLDCAT.forEach(n=>delete DB.set.over[n]);DB.songs.forEach(s=>{if(!s.kind)s.kind=KIND[s.artist]||'';if(!s.tags)s.tags=FOLK.has(s.id)?['民歌時代']:s.artist==='鄭智化'?['90 年代']:[];if(!s.cap)s.cap=s.cover===false?'none':ONE.has(s.yt)?'one':'many';tidy(s.id,s.lines||[]);this.mark(s)})},
 themes:{},fix:{},sig:new Map(),mark(s){this.sig.set(s,s.lines?.length?sigOf(s):'')},
 // 記下每首歌最後手動修改的時間，更新歌單包時才不會蓋掉比較新的修改
 async save(){for(const s of DB.songs){const o=this.sig.get(s);if(o&&o!==sigOf(s))s.ed=Date.now();this.mark(s)}if(!this.local){try{const have=new Set(DB.songs.map(s=>s.id));localStorage.setItem('songs',JSON.stringify({...DB,gone:(this.site||[]).filter(i=>!have.has(i))}));return}catch(e){throw Error('存檔失敗')}}const r=await fetch('/api/songs',{method:'POST',headers:{'Content-Type':'application/json','X-Game':'1'},body:JSON.stringify(DB)});if(!r.ok)throw Error('存檔失敗')}
};
const sigOf=s=>JSON.stringify([s.title,s.artist,s.yt,s.cap,s.kind,s.lang,s.lrclib,s.tags,s.year,s.lines]);
async function save(){try{await Store.save();return true}catch(e){toast('存檔失敗，請確認黑色視窗還開著');return false}}
// ---- 歌詞 ----
const META=/^(作?詞|作?曲|編曲|製作|監製|演唱|歌手|專輯|詞曲|lyrics|music|by\b)|[:：]/i;
function parseLRC(txt){const out=[];for(const raw of txt.split(/\r?\n/)){const ts=[...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];const s=raw.replace(/\[[^\]]*\]/g,'').trim();for(const m of ts)out.push({t:+m[1]*60+ +m[2],s})}return out.sort((a,b)=>a.t-b.t)}
function buildLines(song,rec){
 let L;
 if(rec.syncedLyrics)L=parseLRC(rec.syncedLyrics).map(x=>({t:+(x.t).toFixed(2),s:x.s}));
 else{L=(rec.plainLyrics||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(s=>({t:null,s}));
  if(song.phraseTimes){const ph=L.flatMap(l=>l.s.split(/[\s　]+/)),G=song.phraseGroups;let k=0;const o=[];for(let i=0;i<G.length;i++){o.push({t:song.phraseTimes[i],s:ph.slice(k,k+G[i]).join(' ')});k+=G[i]}if(k===ph.length)L=o}}
 if(song.map){const Z=L.filter(x=>x.s);L=song.map.filter(([i])=>Z[i]).map(([i,t])=>({t,s:Z[i].s}))} // 指定第幾行在第幾秒
 L=L.filter(x=>x.t==null||x.t>(song.from||5)); // 去掉片頭的歌名行
 if(song.lineTimes){L=L.filter(x=>x.s).slice(0,song.lineTimes.length);L.forEach((x,i)=>x.t=song.lineTimes[i]);if(song.lineTimes.length===L.length+1)L.push({t:song.lineTimes[L.length],s:''})} // 多一個時間＝最後一句結束
 if(song.offset)L.forEach(x=>{if(x.t!=null)x.t=+Math.max(0,x.t+song.offset).toFixed(2)});
 const all=L.map(x=>x.s).join('');if(S2T_IF(all)!==all)L.forEach(x=>x.s=S2T(x.s));
 for(const [x,y] of song.fix||[])L.forEach(l=>l.s=l.s.split(x).join(y)); // 歌詞錯字修正
 L=L.filter((x,i)=>!(x.s&&i<8&&META.test(x.s)));
 if(song.times?.length===L.length)L.forEach((x,i)=>x.t=song.times[i]); // 人工對過的時間，行數對得上才用
 for(const i of song.drop||[])if(L[i])L[i].s=''; // 影片裡沒有唱的句子
 return L;
}
const lrc={get:async id=>{const r=await fetch('https://lrclib.net/api/get/'+id);if(!r.ok)throw Error('歌詞庫沒有回應');return r.json()},
 search:async q=>{const r=await fetch('https://lrclib.net/api/search?q='+encodeURIComponent(q));if(!r.ok)throw Error('歌詞庫忙線中，等幾秒再試');return r.json()}};
// 歌詞選到才抓；同一首只抓一次
const loading=new Map();
function loadLyric(s){if(s.lines?.length)return Promise.resolve(true);if(!s.lrclib)return Promise.resolve(false);if(loading.has(s))return loading.get(s);
 const p=(async()=>{for(let k=0;k<3;k++){if(k)await sleep(800*k);try{const L=buildLines(s,await lrc.get(s.lrclib));if(!s.lines?.length){s.lines=tidy(s.id,L);Store.mark(s)}return true}catch(e){}}return false})().finally(()=>loading.delete(s));loading.set(s,p);return p}
// 其他歌在背後慢慢補，不擋畫面
// 異體字統一，再套用歌單包裡的錯字修正；已經存在裝置上的歌詞也一起修
const VAR={'爲':'為','裏':'裡','着':'著','涌':'湧','缘':'緣'};
function tidy(id,L){const F=Store.fix[id]||[];L.forEach((l,k)=>{if(!l.s)return;l.s=l.s.replace(/[爲裏着涌缘]/g,c=>VAR[c]);for(const[a,b,at]of F)if(at==null||at===k)l.s=l.s.split(a).join(b)});return L} // 第三格＝只改第幾行
async function fetchRest(){let n=0;for(const s of [...DB.songs]){if(s.lines?.length||!s.lrclib)continue;await sleep(700);if(await loadLyric(s)&&++n%8===0)save()}if(n)save()}
// 畫面上不顯示標點和引號
// 括號裡的和聲不顯示、不考（整行都是和聲才留著）
const lead1=s=>{const r=s.replace(/[(（][^)）]*[)）]/g,' ');return /\p{L}/u.test(r)?r:s};
const disp=s=>lead1(s.split('|')[0]).replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const phrases=s=>disp(s).split(' ').filter(Boolean);
const nchar=s=>[...Judge.clean(s.split('|')[0])].length;
const timed=s=>(s.lines||[]).filter(l=>l.t!=null&&l.s);
const ready=s=>!!s.yt&&(s.lines?.length?questions(s).length>0:!!s.lrclib);
// ---- 分類 ----  滿 3 首才會出現；歌越多分類越多
const RULES=[['歌名有動物',/[龍虎鳥狗貓魚馬牛羊蝶狼鴨鹿蛇兔豬燕鴿鷹蟬雁鰍]/],['歌名有花草樹木',/[樹花草木葉果棉蓮菊梅櫻茶蘭林]|百合/],['歌名有天氣',/[雨雪風雲虹霧晴雷霜颱]|太陽|陽光|閃電/],['歌名有季節',/[春夏秋冬]/],['歌名有數字',/[一二兩三四五六七八九十千萬\d]|百(?!合)/],['歌名有「你」',/[你妳您]/],['歌名有時間',/[年夜晚晨昨秒]|今[天日年生]|明[天日年]|時[分間光候刻]|[一二三四五六七八九十]月|月份|分鐘|生日|日子/],['歌名有地方',/[城路道街站橋家鄉港店樓巷村國灣]|挪威|可可托海|太平洋/],['歌名有愛',/[愛情戀心]/],['歌名有海和水',/[海水河江湖灣潮浪洋]/],['歌名有「我」',/我/],['歌名有月亮星星夜晚',/[月星夜晚]/],['傷心的歌名',/傷心|[哭淚憂愁孤]|寂寞/],['歌名有顏色',/[紅黃藍綠白黑紫金銀彩]/]];
const LONG='歌名七個字以上',OLDCAT=['歌名有天空','歌名有山水','歌名有人','歌名三個字以內','四個字的歌名','歌名特別長'];
function categories(all){const P=DB.songs.filter(ready),m=new Map(),gone=new Set(DB.set.gone||[]),over=DB.set.over||{},put=(n,s)=>{if(!m.has(n))m.set(n,new Set());m.get(n).add(s)},add=(n,s)=>{if(!gone.has(n)&&!over[n]?.del?.includes(s.id))put(n,s)};
 for(const s of P){(s.tags||[]).forEach(t=>put(t,s));if(s.artist)add(s.artist,s);if(s.kind)add({m:'男歌手',f:'女歌手',g:'樂團與合唱'}[s.kind],s);if(s.year>1900)add(Math.floor(s.year/10)*10+' 年代',s);if(s.year>=2000)add('2000 年以後',s);if(s.lang!=='zh')add(LANG[s.lang]+'歌',s);for(const[n,r]of RULES)if(r.test(s.title))add(n,s);for(const n in Store.themes)if(Store.themes[n].includes(s.id))add(n,s);const L=(s.title.match(/[\p{L}\p{N}]/gu)||[]).length;if(L)add(L>=7?LONG:`歌名${'一兩三四五六'[L-1]}個字`,s)}
 for(const n in over)if(!gone.has(n)){if(!m.has(n))m.set(n,new Set());P.forEach(s=>{if(over[n].add?.includes(s.id))m.get(n).add(s)})} // 手動加進自動分類的歌
 const off=new Set(DB.set.off||[]),mine=new Set(myCats());
 return [...m].map(([n,s])=>({n,s:[...s],mine:mine.has(n)})).filter(c=>(c.s.length>=3||(all&&over[c.n]))&&(all||!off.has(c.n)))}
const myCats=()=>[...new Set([...(DB.set.cats||[]),...DB.songs.flatMap(s=>s.tags||[])])];
// ---- 出題 ----  挖空一律從一行的開頭開始，暫停點才準
const LEN=[[3,6],[3,7],[4,8],[5,9],[5,10],[6,11],[7,12],[7,14],[8,16],[9,18]];
// 一行算幾句：短的詞組併到 5 個字以上才算一句
const nsent=s=>{let n=0,k=0;for(const p of phrases(s)){k+=nchar(p);if(k>=5){n++;k=0}}return Math.max(1,n)};
// 題目前至少先唱 MINL 句、且不少於 14 秒；唱完後空 11 秒以上算間奏，不往前跨
const MINL=5;
function questions(song,lv=5){const a=lead(song,lv,MINL);return a.length>=3?a:lead(song,lv,3)}
function lead(song,lv,minL){
 const all=(song.lines||[]).filter(l=>l.t!=null),L=all.filter(l=>l.s),[lo,hi]=LEN[Math.max(0,Math.min(9,lv-1))],out=[];
 for(let i=2;i<L.length;i++){
  const ph=phrases(L[i].s);if(!ph.length)continue;let k=1,n=nchar(ph[0]);while(k<ph.length&&n<lo){n+=nchar(ph[k]);k++}
  if(n<2||n>20||new Set(Judge.clean(ph.slice(0,k).join(''))).size<3)continue; // 啦啦啦不出題
  let st=i-1,c=nsent(L[st].s);while(st>0&&(c<minL||L[i].t-L[st].t<14)&&L[st].t-L[st-1].t-nchar(L[st-1].s)*.62<11){st--;c+=nsent(L[st].s)}
  if(c<minL||L[i].t-L[st].t<4||L[i].t-L[st].t>60)continue;
  const next=(all.find(l=>l.t>L[i].t+.01)||{t:L[i].t+8}).t,tot=nchar(ph.join('')),span=Math.min(next-L[i].t,Math.max(tot*.62,3));
  const whole=k===ph.length,ans=whole&&L[i].s.includes('|')?L[i].s:ph.slice(0,k).join(' ');
  const seen=L.slice(0,i).some(x=>Judge.clean(x.s)===Judge.clean(L[i].s));
  let w=n>=lo&&n<=hi?6:1/(1+Math.min(Math.abs(n-lo),Math.abs(n-hi)));if(lv<=3&&seen)w*=2;if(lv>=8&&seen)w*=.4;if(L[i].t-L[i-1].t>12)w*=.15;
  out.push({i,st,start:Math.max(0,L[st].t-.4),stop:L[i].t,end:Math.min(next+.2,L[i].t+span+2.5),n,ans,rest:!whole,w,lines:L.slice(st,i),text:L[i].s.split('|')[0],next,fillEnd:L[i].t+span});
 }return out}
function pick(song,lv,avoid){let q=questions(song,lv).filter(x=>!avoid?.has(song.id+':'+x.i));if(!q.length)q=questions(song,lv);let r=Math.random()*q.reduce((a,x)=>a+x.w,0);for(const x of q){r-=x.w;if(r<=0)return x}return q[q.length-1]}
function decoys(song,q){const len=nchar(q.ans),A=Judge.clean(q.ans.split('|')[0]);const get=s=>timed(s).flatMap(l=>{const p=phrases(l.s),o=[];for(let i=0;i<p.length;i++){let a='';for(let j=i;j<p.length;j++){a+=(a?' ':'')+p[j];o.push(a)}}return o});
 const seen=new Set([A]),used=new Set(q.lines.flatMap(l=>phrases(l.s)).map(Judge.clean)),out=[];
 for(const pool of [get(song),shuffle(DB.songs.filter(s=>s!==song)).flatMap(get)]){const c=shuffle(pool).filter(x=>!used.has(Judge.clean(x))).sort((a,b)=>Math.abs(nchar(a)-len)-Math.abs(nchar(b)-len));for(const x of c){const k=Judge.clean(x);if(seen.has(k)||Math.abs(nchar(x)-len)>2||Judge.judge(q.ans,x,song.lang,.8).score>.7)continue;seen.add(k);out.push(x);if(out.length===2)return out}}return out}
// ---- 聲音 ----
const Snd={c:null,t(f,d=.12,at=0,type='triangle',g=.16){try{const c=this.c=this.c||new AudioContext(),o=c.createOscillator(),v=c.createGain(),T=c.currentTime+at;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(g,T);v.gain.exponentialRampToValueAtTime(.001,T+d);o.connect(v).connect(c.destination);o.start(T);o.stop(T+d)}catch(e){}},
 stop(){this.t(880,.09);this.t(660,.16,.09)},win(){[523,659,784,1047].forEach((f,i)=>this.t(f,.28,i*.1))},lose(){[392,330,262].forEach((f,i)=>this.t(f,.34,i*.18,'sawtooth',.07))},tick(){this.t(1200,.03,0,'square',.05)}};
// ---- YouTube ----
let ytApi;function loadYT(){return ytApi=ytApi||new Promise((ok,no)=>{if(window.YT?.Player)return ok();window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{ytApi=null;no(Error('連不上 YouTube'))};document.head.append(s)})}
// 比歌詞時間提早多少停（每台裝置可調，藍牙喇叭或電視聲音慢就調大）
const lead0=()=>DB.set.lead??.25;
class Tube{constructor(el){this.el=el;this.err=null}
 async init(id){if(this.p)return;await loadYT();await new Promise(ok=>{this.p=new YT.Player(this.el,{videoId:id,width:'100%',height:'100%',playerVars:{controls:0,disablekb:1,rel:0,playsinline:1,iv_load_policy:3,cc_load_policy:0,fs:0,origin:location.origin},events:{onReady:ok,onError:e=>{this.err=e.data;this.onerr?.(e.data)},onStateChange:e=>{this.state=e.data}}})})}
 async load(id,at=0){this.err=null;await this.init(id);this.id=id;this.p.setVolume(DB.set.vol);this.p.loadVideoById({videoId:id,startSeconds:at})}
 time(){return this.p?.getCurrentTime?.()||0}pause(){this.p?.pauseVideo?.()}
 // 從 a 播到 b；回傳 'ok' | 'err' | 'cancel'
 play(id,a,b,tick,fade=true){const tok=this.tok={};return new Promise(async res=>{let started=false,hint=0,T=Date.now(),last=Date.now();try{if(this.id!==id||this.err)await this.load(id,a);else{this.p.setVolume(DB.set.vol);this.p.seekTo(a,true);this.p.playVideo()}}catch(e){return res('err')}
  const loop=()=>{if(this.tok!==tok)return res('cancel');if(this.err)return res('err');const t=this.time();if(!started){if(this.state===1&&t>=a-1.5&&t<b+1)started=true;else{const w=Date.now()-T;if(w>3500&&!hint){hint=1;this.onwait?.()}if(w>25000)return res('err')}}
   if(started){if(this.state===1)last=Date.now();else if(Date.now()-last>20000)return res('err');tick?.(t);if(fade&&t>b-.15)this.p.setVolume(DB.set.vol*Math.max(0,(b-t)/.15));if(t>=b){this.pause();return res('ok')}}setTimeout(loop,16)};loop()})}
 cancel(){this.tok=null;this.pause()}}
