// CMOS：依主人的「cmos_Q版角色表」重繪（SVG）
(function(){
const K='#231a15',O='#f5ad5b',D='#d98534',G='#e8edae';
const ST=`stroke="${K}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`;
const TAIL=`<g class="tail"><path d="M352 546c44 0 30-60 46-92 14-28 54-26 56 2 2 24-28 30-36 12" fill="none" stroke="${K}" stroke-width="37" stroke-linecap="round"/><path d="M352 546c44 0 30-60 46-92 14-28 54-26 56 2 2 24-28 30-36 12" fill="none" stroke="${O}" stroke-width="24" stroke-linecap="round"/><path d="M352 546c44 0 30-60 46-92 14-28 54-26 56 2 2 24-28 30-36 12" fill="none" stroke="${D}" stroke-width="24" stroke-dasharray="9 20" stroke-dashoffset="-14"/></g>`;
const BODY=`<path d="M144 350c-14 34-46 84-64 130-22 50-8 74 58 74h140c66 0 80-24 58-74-18-46-50-96-64-130z" fill="#fff"/><path d="M147 366c-4 60-22 116-62 156-14-22-6-44 14-82 18-34 36-58 48-74zM269 366c4 60 22 116 62 156 14-22 6-44-14-82-18-34-36-58-48-74z" fill="${O}"/><path d="M118 428q16 1 22 6-14 8-28 6zM98 464q22 0 32 8-20 8-38 4zM298 428q-16 1-22 6 14 8 28 6zM318 464q-22 0-32 8 20 8 38 4z" fill="${D}"/><path d="M144 350c-14 34-46 84-64 130-22 50-8 74 58 74h140c66 0 80-24 58-74-18-46-50-96-64-130" fill="none" ${ST}/><path d="M170 504l20 46M208 504v46M246 504l-20 46" fill="none" ${ST}/>`;
const FACE='M142 371C62 366 2 340-2 282c-2-38 8-70 38-100 4-34 10-84 18-114 6-24 26-28 40-14l50 62c40-8 88-8 128 0l54-62c14-14 34-10 40 14 8 30 14 80 18 114 30 30 40 62 38 100-4 58-64 84-144 89z';
const HEAD=`<g class="head" transform-origin="208 340"><g fill="#fff" stroke="none"><path d="${FACE}"/></g>
<clipPath id="cf"><path d="${FACE}"/></clipPath><g clip-path="url(#cf)"><path d="M200 100c0 70-8 130-24 160-20 34-80 42-190 46V0h214zM216 100c0 70 8 130 24 160 20 34 80 42 190 46V0H216z" fill="${O}"/><path d="M168 112h18c2 26-2 48-8 60-8-14-12-34-10-60zM248 112h-18c-2 26 2 48 8 60 8-14 12-34 10-60zM-4 236q26 2 36 12-18 8-36 6zM-2 268q18 0 26 8-12 8-26 6zM420 236q-26 2-36 12 18 8 36 6zM418 268q-18 0-26 8 12 8 26 6z" fill="${D}"/></g>
<path d="M58 164c6-36 14-60 24-72 6-6 12-4 18 2l38 42c-34 4-60 14-80 28zM358 164c-6-36-14-60-24-72-6-6-12-4-18 2l-38 42c34 4 60 14 80 28z" fill="#f8cdc6"/><path d="M56 166c6-40 14-64 24-76 6-6 12-6 18 0l36 40M360 166c-6-40-14-64-24-76-6-6-12-6-18 0l-36 40" fill="none" ${ST}/>
<path d="M142 371C62 366 2 340-2 282c-2-38 8-70 38-100 4-34 10-84 18-114 6-24 26-28 40-14l50 62c40-8 88-8 128 0l54-62c14-14 34-10 40 14 8 30 14 80 18 114 30 30 40 62 38 100-4 58-64 84-144 89" fill="none" ${ST}/>
<path d="M36 318l-46 17M44 332l-34 28M380 318l46 17M372 332l34 28" ${ST} stroke-width="5"/>
<g class="e-half"><path d="M20 224c0 60 26 88 74 88 52 0 84-32 90-82z" fill="${G}" ${ST}/><path d="M396 224c0 60-26 88-74 88-52 0-84-32-90-82z" fill="${G}" ${ST}/><path d="M74 229a42 42 0 1 0 82 3zM258 232a42 42 0 1 0 82-3z" fill="${K}"/><circle cx="98" cy="250" r="12" fill="#fff"/><circle cx="288" cy="250" r="12" fill="#fff"/><path d="M12 220l178 10M404 220l-178 10" ${ST} stroke-width="9"/></g>
<g class="e-round"><circle cx="106" cy="256" r="50" fill="${G}" ${ST}/><circle cx="310" cy="256" r="50" fill="${G}" ${ST}/><circle cx="114" cy="260" r="23" fill="${K}"/><circle cx="302" cy="260" r="23" fill="${K}"/><circle cx="105" cy="251" r="8" fill="#fff"/><circle cx="293" cy="251" r="8" fill="#fff"/></g>
<g class="e-happy" fill="none" ${ST} stroke-width="8"><path d="M58 280q42-56 86 0M272 280q44-56 86 0"/></g>
<g class="e-sleep" fill="none" ${ST} stroke-width="8"><path d="M58 262q42 40 86 0M272 262q44 40 86 0"/></g>
<ellipse cx="234" cy="301" rx="12" ry="8" fill="${O}" transform="rotate(-10 234 301)"/>
<g class="m-open"><path d="M186 324Q202 326 208 312 214 326 230 324C230 346 221 358 208 358S186 346 186 324z" fill="#c34d55" ${ST} stroke-width="5"/><path d="M196 345q12-9 24 0-4 10-12 10t-12-10z" fill="#f58d95"/></g>
<path d="M164 308c0 24 38 26 44 4 6 22 44 20 44-4" fill="none" ${ST} stroke-width="6"/><path d="M197 292q11-5 22 0-2 12-11 14-9-2-11-14z" fill="#ef9a8d" ${ST} stroke-width="5"/></g>`;
const BOW=`<g><path d="M208 384l-44-20v42zM208 384l44-20v42z" fill="#c3272b" ${ST} stroke-width="5"/><circle cx="208" cy="385" r="11" fill="#f7c948" ${ST} stroke-width="5"/></g>`;
const MIC=`<g class="mic"><path d="M278 492l-22-62" stroke="${K}" stroke-width="20" stroke-linecap="round"/><path d="M278 492l-22-62" stroke="#5b5f6b" stroke-width="9" stroke-linecap="round"/><circle cx="250" cy="414" r="22" fill="#d5d8df" ${ST} stroke-width="6"/><path d="M234 408l30 14M238 426l24-22" stroke="#8a8f9c" stroke-width="4"/><path d="M330 470c-20-8-44-6-58 4-14 12-4 32 16 30 20 0 36-6 46-14" fill="#fff" ${ST} stroke-width="6"/></g>`;
const DROP=`<path class="drop" d="M426 176c14 20 16 40 0 42-18-2-14-24 0-42z" fill="#9fd0f0" ${ST} stroke-width="5"/>`;
const ZZZ=`<g class="zzz" fill="#cfe5ff" font-weight="900" font-family="sans-serif"><text x="372" y="70" font-size="52">Z</text><text x="412" y="34" font-size="36">z</text></g>`;
const wrap=(c,x)=>`<svg class="cmos ${c}" viewBox="-20 -10 500 580" role="img" aria-label="CMOS">${TAIL}${BODY}${BOW}${HEAD}${x}</svg>`;
let n=0;const uid=h=>{const i='cf'+(++n);return h.replace('id="cf"',`id="${i}"`).replace('url(#cf)',`url(#${i})`)};
Object.defineProperty(window,'CMOS_SIT',{get:()=>uid(wrap('',MIC+DROP))});Object.defineProperty(window,'CMOS_HEAD',{get:()=>uid(`<svg class="cmos" viewBox="-20 -6 456 384" aria-hidden="true">${HEAD}</svg>`)});
const PAW=x=>`<path d="M${x} 6h54q14 0 14 16v26q0 20-41 20t-41-20V22q0-16 14-16z" fill="#fff" ${ST} stroke-width="6"/><path d="M${x+14} 50v15M${x+40} 50v15" ${ST} stroke-width="5"/>`;
window.CMOS_PAWS=`<svg viewBox="0 0 416 74" aria-hidden="true">${PAW(40)}${PAW(322)}</svg>`;
window.CMOS_PRINT=`<svg viewBox="0 0 60 60" aria-hidden="true" fill="currentColor"><ellipse cx="30" cy="41" rx="15" ry="12"/><ellipse cx="11" cy="27" rx="6" ry="8"/><ellipse cx="23" cy="15" rx="6" ry="9"/><ellipse cx="38" cy="15" rx="6" ry="9"/><ellipse cx="49" cy="27" rx="6" ry="8"/></svg>`;
Object.defineProperty(window,'CMOS_FLOP',{get:()=>uid(wrap('sleep',ZZZ))});
})();
