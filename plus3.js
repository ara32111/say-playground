/* ===== 더하기 3 특훈 (토순이 🐰) — +2 다음 단계: 세 번 뛰면서 몇 번 뛰었는지 세기 + 큰 수부터 세기 =====
   uses math.js (MT, MGAME, numKo, opClip, chefRow, eqHtml, Q, numOpts, numCards, maState, maReward, rint, tick)
   + plus2.js (p2Seq, rep, fillQ, p2Ask) + hangul.js (good, bad, koPraise) + main page helpers.
   Clips: audio/ma.js (numbers, op phrases) + audio/p3.js (prompts) */
document.head.insertAdjacentHTML('beforeend', `<style>
.p3vis{width:100%;display:flex;justify-content:center}
.pond.p4{width:min(520px,100%)}
.stone .hopn{position:absolute;top:-1.3em;left:50%;transform:translateX(-50%);font-family:var(--f-display);font-weight:700;font-size:.62em;color:var(--berry);animation:pop .35s;pointer-events:none}
.hopbox3{height:clamp(120px,20vmin,160px);width:min(460px,100%);display:flex;align-items:flex-end;justify-content:center;border-bottom:6px dotted rgba(36,48,92,.18)}
.shadowbun{font-size:clamp(60px,12vmin,96px);line-height:1;filter:brightness(0);opacity:.25;transform:translateX(-150px)}
.shadowbun.go{animation:hop3 2s ease-in-out forwards}
@keyframes hop3{0%{transform:translate(-150px,0)}16%{transform:translate(-100px,-60px)}32%{transform:translate(-50px,0)}50%{transform:translate(0,-60px)}66%{transform:translate(50px,0)}83%{transform:translate(100px,-60px)}97%,100%{transform:translate(150px,0)}}
.hopcount{display:flex;gap:clamp(8px,2vmin,16px);justify-content:center}
.hc{width:clamp(48px,8vmin,64px);aspect-ratio:1;border-radius:50%;border:4px dashed rgba(36,48,92,.25);display:flex;align-items:center;justify-content:center;font-family:var(--f-display);font-weight:700;font-size:clamp(22px,4vmin,32px);color:var(--ink-soft)}
.hc.on{border:4px solid var(--berry);background:#FCE3EC;color:var(--berry);animation:pop .35s}
.p3lock{opacity:.45}
.p3sec{font-family:var(--f-display);font-weight:700;font-size:clamp(18px,3vmin,24px);color:var(--ink-soft);margin-top:6px}
.bigpick{display:flex;gap:clamp(14px,4vmin,30px);justify-content:center;align-items:center}
.bigpick .card.num{min-width:clamp(120px,24vmin,180px)}
.bigpick .card.num.start{background:var(--butter)}
.swaprow{display:flex;align-items:center;justify-content:center}
.swaprow .eq{transition:opacity .3s}
:root[data-device="phone"] .hc{width:44px;font-size:20px}
</style>`);

const P3S = [
  {id:'chain',   t:'+2 하고 +1 더 = +3', k:'아는 더하기 2로 시작해요',          e:'➕'},
  {id:'fade',    t:'사라지는 징검다리',   k:'돌의 숫자가 하나씩 숨어요',         e:'🪨'},
  {id:'finger',  t:'손가락 깡총',         k:'뛸 때마다 손가락 하나씩 접기',      e:'✋'},
  {id:'machine', t:'+3 마법 기계',        k:'식만 보고 풀어요',                  e:'✨'},
  {id:'flash',   t:'번개 +3',             k:'빠르게 풀기',                       e:'⚡'},
  {id:'big',     t:'큰 수부터 세기',      k:'3 + 6은 6에서 출발해요',            e:'🔄'}
];
const P3CORE = ['chain','fade','finger','machine','flash'];
const p3St = () => { const m=maState(); if(!m.p3) m.p3 = {done:{}}; return m.p3; };
const p3CoreDone = () => P3CORE.every(k=>p3St().done[k]);
const BUN = '<span class="frog roo" id="roo">🐰</span>';

function p3Home(){
  curLang='ma'; updateBar(); nav('수학 · 더하기 3 특훈', maHome); loadAudio('p3');
  const d = p3St().done, open = p3CoreDone();
  const btn = (s,i,lock) => `
        <button class="stagebtn ${d[s.id]?'done':''} ${lock?'p3lock':''}" data-s="${s.id}">
          <span class="num">${lock?'🔒':i+1}</span>
          <span style="min-width:0"><span class="t ko-s">${s.e} ${s.t}</span><span class="k">${lock?'1~5번을 다 하면 열려요':s.k}</span></span>
          <span class="stk" aria-hidden="true">${d[s.id]?'⭐':''}</span>
        </button>`;
  stage.innerHTML = `
    <div class="hero"><h1>🐰 토순이의 더하기 3</h1><p>세 번 깡총! 몇 번 뛰었는지 세면서 가요</p></div>
    <div class="grid2">${P3S.slice(0,5).map((s,i)=>btn(s,i,false)).join('')}</div>
    <div class="p3sec">다음 스테이지</div>
    <div class="grid2">${btn(P3S[5],5,!open)}</div>
    <div class="guide">엄마 가이드: 1번부터 차례로 해요. 더하기 3에서는 "몇 번 뛰었는지" 놓치기 쉬워요. 뛸 때마다 손가락을 하나씩 접게 해 주세요. 출발 숫자까지 세면(5+3 → "오, 육, 칠") 답이 하나 작게 나와요. 1~5번을 다 하면 6번 "큰 수부터 세기"가 열려요.</div>`;
  stage.querySelectorAll('.stagebtn').forEach(b=>b.onclick=()=>{
    if(b.dataset.s==='big' && !p3CoreDone()){ bad(b); return sayOne('더하기 삼을 먼저 다 해요!'); }
    p3Go(b.dataset.s);
  });
}
async function p3Go(id){
  const s = P3S.find(x=>x.id===id); curLang='ma'; updateBar(); nav(`더하기 3 · ${s.t}`, p3Home);
  const title = $('#barName').textContent;
  stage.innerHTML = `<div class="progress">Loading…</div>`;
  await Promise.all([loadAudio('ma'), loadAudio('p3')]);
  if($('#barName').textContent !== title) return;
  P3GAME[id]();
}
function p3Done(id){
  const st = p3St(); const first = P3CORE.includes(id) && !p3CoreDone(); st.done[id] = true; save();
  if(first && p3CoreDone() && !maState().done.plus3) return maReward('plus3');
  const i = P3S.findIndex(s=>s.id===id), s = P3S[i], nx = P3S[i+1];
  const nxOpen = nx && (nx.id!=='big' || p3CoreDone());
  stage.innerHTML = `
    <div class="reward"><div class="medal" aria-hidden="true">${s.e}</div>
      <h2>잘했어요, <span id="rwName"></span>!</h2><p class="guide">${s.t} 끝!</p></div>
    <div class="row"><button class="big alt" id="toP3">⬅️ 토순이</button>${nxOpen?`<button class="big go" id="nextS">다음: ${nx.t} ➜</button>`:''}</div>`;
  $('#rwName').textContent = state.name;
  fanfare(); burst(innerWidth/2, innerHeight/2, '⭐🎉✨🐰'); koPraise();
  $('#toP3').onclick = p3Home;
  if(nxOpen) $('#nextS').onclick = ()=>p3Go(nx.id);
}

/* ---------- shared ---------- */
/* options for a+3 always include a+2 (two hops only, or counting the start number) */
const p3Opts = a => shuffle([a+3, a+2, Math.random()<.5 ? a+4 : a+1]);
const p3Wrong = (a, n) => sayOne(
  n===a+2 ? '두 번만 뛰었네! 한 번 더!' :
  n===a+1 ? '한 번만 뛰었네! 두 번 더!' :
  n<=a    ? '아직 안 뛰었어요!' :
  n===a+4 ? '한 번 더 뛰었어요! 세 번만!' : '너무 멀리 뛰었어요! 세 번만!');

/* number-line pictures: all numbers / only the start / four stones / none (shadow bunny) */
function p3Vis(a, mode){
  if(mode==='none') return `<div class="hopbox3"><span class="shadowbun" id="shbun">🐰</span></div>`;
  const ns = mode==='four' ? [a, a+1, a+2, a+3] : Array.from({length:8}, (_,k)=>Math.max(0, a-2)+k);
  return `<div class="pond ${mode==='four'?'p4':''}"><div class="stones">${ns.map(n=>`
    <div class="stone" data-n="${n}"><span class="sn">${mode==='all'||n===a ? n : ''}</span>${n===a?BUN:''}</div>`).join('')}</div></div>`;
}
function shadowHop3(){
  const s=$('#shbun'); if(!s) return;
  s.classList.remove('go'); void s.offsetWidth; s.classList.add('go');
  [600,1250,1900].forEach((t,k)=>setTimeout(()=>tone([[640+k*120,.1]]), t));
}
/* bunny hops three stones, marking ①②③ above each landing; reveal=true lights up hidden numbers and says them */
const HOPN = ['①','②','③'];
async function hopBun(a, reveal=true){
  const bun=$('#roo'); if(!bun) return;
  for(let k=1;k<=3;k++){
    await wait(220);
    const st = stage.querySelector(`.stone[data-n="${a+k}"]`); if(!st) return;
    st.appendChild(bun); tone([[523+k*120,.12]]);
    if(!st.querySelector('.hopn')) st.insertAdjacentHTML('beforeend', `<span class="hopn">${HOPN[k-1]}</span>`);
    if(reveal){ const sn=st.querySelector('.sn'); if(!sn.textContent){ sn.textContent=a+k; st.classList.add('lit'); } await sayOne(numKo(a+k)); }
    else await wait(380);
  }
  if(reveal) stage.querySelector(`.stone[data-n="${a+3}"]`).classList.add('on');
}
const MERGE3 = '더하기 이 하고, 또 더하기 일 하면, 더하기 삼!';
const sentence3 = a => [numKo(a), opClip('+',3,false), numKo(a+3)];

/* 1. +2 하고 +1 더 = +3 — rounds 1-4: solve a+2, carry it down, +1 more, rows merge into a+3.
      rounds 5-8: a+3 directly; after a wrong tap the +2, +1 steps appear as help */
function p3Chain(){
  const as = p2Seq(rep(8,[0,7])); let i=0;
  const next = ()=>{ i++; i<as.length ? show() : p3Done('chain'); };
  const row = (x,b,r,id,cls='') => `<div class="eq sm ${cls}" id="${id}">${x}<span class="op">+</span>${b}<span class="op">=</span>${r}</div>`;
  const q = id => `<span class="q" id="${id}">?</span>`;
  function show(){
    const a = as[i];
    stage.innerHTML = `
      <div class="progress">${i+1} / ${as.length}</div>
      ${chefRow('🐰', i<4 ? '더하기 이 하고, 한 번 더 뛰어 봐요!' : '더하면 얼마일까요?')}
      <div class="p2rows" id="rows"></div>
      <div id="ask" class="ask"></div>`;
    (i<4 ? guided : direct)(a);
  }
  async function merge(a){
    $('#rows').querySelectorAll('.eq').forEach(e=>e.classList.add('dim'));
    $('#rows').insertAdjacentHTML('beforeend', `<div class="p2note">+2 +1 = +3</div>${row(a,3,a+3,'r3','p2big')}`);
    fanfare(); await sayAll(MERGE3, ...sentence3(a)); await wait(500);
  }
  async function guided(a){
    const ask=$('#ask');
    $('#rows').innerHTML = row(a,2,q('q1'),'r1') + row(q('s2'),1,q('q2'),'r2','dim');
    const v1 = ()=>sayAll('더하기 이 하고, 한 번 더 뛰어 봐요!', numKo(a), opClip('+',2,true)); v1(); $('#again').onclick=v1;
    await p2Ask(ask, a+2, numOpts(a+2,0,100));
    fillQ(a+2,'q1'); ask.innerHTML=''; await sayAll(numKo(a), opClip('+',2,false), numKo(a+2));
    await wait(200); fillQ(a+2,'s2'); $('#s2').classList.add('popin'); $('#r2').classList.remove('dim'); tick(); await wait(400);
    const v2 = ()=>sayAll(numKo(a+2), opClip('+',1,true)); v2(); $('#again').onclick=v2;
    await p2Ask(ask, a+3, numOpts(a+3,0,100));
    fillQ(a+3,'q2'); ask.innerHTML=''; await sayAll(numKo(a+2), opClip('+',1,false), numKo(a+3));
    await merge(a); next();
  }
  async function direct(a){
    const rows=$('#rows'), ask=$('#ask');
    rows.innerHTML = row(a,3,q('qv'),'r0','p2big');
    const v = ()=>sayAll(numKo(a), opClip('+',3,true)); v(); $('#again').onclick=v;
    let helped=false;
    await p2Ask(ask, a+3, p3Opts(a), async n=>{
      await p3Wrong(a,n);
      if(!helped){ helped=true; rows.insertAdjacentHTML('beforeend', `<div class="p2note">+2 하고, 또 +1</div>${row(a,2,a+2,'h1','popin')}${row(a+2,1,'?','h2','popin')}`); }
    });
    fillQ(a+3); ask.innerHTML='';
    if(helped) $('#h2').lastChild.textContent = a+3;
    else rows.insertAdjacentHTML('beforeend', `<div class="p2note">+2 +1 = +3</div>${row(a,2,a+2,'h1','dim popin')}${row(a+2,1,a+3,'h2','dim popin')}`);
    await sayAll(MERGE3, ...sentence3(a)); await wait(500); next();
  }
  show();
}

/* 2. 사라지는 징검다리 — rounds 1-2 all numbers, 3-4 only the start stone, 5-6 four stones, 7-8 none (shadow hop).
      a wrong answer re-shows one help level up; after the right answer the bunny hops with ①②③ */
function p3Fade(){
  const as = p2Seq(rep(8,[0,7])), M = ['all','all','start','start','four','four','none','none'], ORDER = ['all','start','four','none'];
  let i=0;
  const next = ()=>{ i++; i<as.length ? show(M[i]) : p3Done('fade'); };
  function show(mode, retry=false){
    const a = as[i];
    stage.innerHTML = `
      <div class="progress">${i+1} / ${as.length}${retry?' · 🔁 돌을 더 보여 줄게요':''}</div>
      ${chefRow('🐰','토순이가 어디에 도착할까요?')}
      <div id="vis" class="p3vis">${p3Vis(a, mode)}</div>
      ${eqHtml(a,'+',3,Q)}
      <div id="ask" class="ask"></div>`;
    const v = ()=>{ if(mode==='none') shadowHop3(); return retry ? sayAll(numKo(a), opClip('+',3,true)) : sayAll('토순이가 어디에 도착할까요?', numKo(a), opClip('+',3,true)); };
    v(); $('#again').onclick=v;
    p2Ask($('#ask'), a+3, p3Opts(a), async n=>{
      await p3Wrong(a,n);
      const k = ORDER.indexOf(mode); if(k>0) show(ORDER[k-1], true);
    }).then(async ()=>{
      fillQ(a+3);
      if(mode==='none') $('#vis').innerHTML = p3Vis(a,'four');
      await hopBun(a, true); await sayAll(...sentence3(a)); await wait(400); next();
    });
  }
  show(M[0]);
}

/* 3. 손가락 깡총 — the bunny says the start number; the child taps three footprints saying the next numbers aloud
      and folds one finger per hop; the hop counter ①②③ fills so the count is never lost */
function p3Finger(){
  const as = p2Seq([...rep(6,[0,7]), ...rep(2,[10,16])]); let i=0;
  const next = ()=>{ i++; i<as.length ? show() : p3Done('finger'); };
  function show(){
    const a = as[i];
    stage.innerHTML = `
      <div class="progress">${i+1} / ${as.length}</div>
      ${chefRow('🐰','발자국을 누를 때마다 손가락을 하나씩 접어요!')}
      ${eqHtml(a,'+',3,Q)}
      <div class="row feet">
        <div class="foot start">🐰<span class="fn">${a}</span></div>
        ${[1,2,3].map(k=>`<button class="foot" data-k="${k}" aria-label="${k}번째 깡총">🐾<span class="fn"></span></button>`).join('')}
      </div>
      <div class="hopcount" aria-label="뛴 횟수">${[1,2,3].map(k=>`<span class="hc" data-k="${k}">${k}</span>`).join('')}</div>
      <div id="ask" class="ask"></div>
      ${i===0?'<div class="guide">엄마 가이드: 토순이가 출발 숫자를 말하면, 발자국을 하나 누를 때마다 다음 수를 소리 내어 말하고 손가락을 하나씩 접게 해 주세요. (오 → "육!" ☝️ "칠!" ✌️ "팔!" 🤟) 출발 숫자는 세지 않아요.</div>':''}`;
    const v = ()=>sayAll('발자국을 누를 때마다 손가락을 하나씩 접어요!', numKo(a)); v(); $('#again').onclick=v;
    const feet = [...stage.querySelectorAll('button.foot')]; let step=0;
    feet.forEach(f=>f.onclick=()=>{
      const k = +f.dataset.k;
      if(k!==step+1){ if(k>step+1) bad(f); return; }
      step=k; f.classList.add('on'); stage.querySelector(`.hc[data-k="${k}"]`).classList.add('on'); tone([[523+k*120,.12]]);
      if(step===3) setTimeout(ask, 450);
    });
    async function ask(){
      await p2Ask($('#ask'), a+3, p3Opts(a), n=>p3Wrong(a,n));
      fillQ(a+3); $('#ask').innerHTML='';
      await sayOne(numKo(a));
      for(let k=1;k<=3;k++){ const fn=feet[k-1].querySelector('.fn'); fn.textContent=a+k; fn.parentElement.classList.add('popin'); await wait(150); await sayOne(numKo(a+k)); }
      await wait(250); await sayAll(...sentence3(a)); await wait(400); next();
    }
  }
  show();
}

/* 4. +3 마법 기계 — equation only (sums to 10, then to 20); a wrong answer flashes four blank stones and a hop, then try again */
function p3Machine(){
  const as = p2Seq([...rep(4,[0,7]), ...rep(4,[8,17])]); let i=0;
  const next = ()=>{ i++; i<as.length ? show() : p3Done('machine'); };
  function show(){
    const a = as[i];
    stage.innerHTML = `
      <div class="progress">${i+1} / ${as.length}</div>
      ${chefRow('🐰','마법 기계에 넣으면 무엇이 나올까요?')}
      <div class="mach"><div class="mnum2">${a}</div><span class="arrow">➜</span><div class="mbox" id="mbox">✨ +3</div><span class="arrow">➜</span><div class="mnum2" id="mout">?</div></div>
      ${eqHtml(a,'+',3,Q)}
      <div id="peek" class="p3vis"></div>
      <div id="ask" class="ask"></div>`;
    const buzz = ()=>{ const m=$('#mbox'); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); tone([[440,.08],[660,.08],[880,.12]]); };
    const v = ()=>{ buzz(); return sayAll(i===0?'마법 기계에 넣으면 무엇이 나올까요?':numKo(a), ...(i===0?[numKo(a)]:[]), opClip('+',3,true)); };
    v(); $('#again').onclick=v;
    p2Ask($('#ask'), a+3, p3Opts(a), async n=>{
      $('#peek').innerHTML = p3Vis(a,'four');
      await Promise.all([p3Wrong(a,n), hopBun(a,false)]);
      await wait(700); $('#peek').innerHTML='';
    }).then(async ()=>{
      $('#peek').innerHTML=''; fillQ(a+3); const o=$('#mout'); o.textContent=a+3; o.classList.add('got'); buzz();
      await sayAll(...sentence3(a)); await wait(400); next();
    });
  }
  show();
}

/* 5. 번개 +3 — 10 quick questions (start 0-17), 5-second bar; slow or wrong ones listed at the end */
function p3Flash(){
  const as = p2Seq(rep(10,[0,17])); let i=0, fast=0; const miss=new Set();
  function show(){
    const a = as[i], t0 = performance.now(); let wrong=false;
    stage.innerHTML = `
      <div class="progress">⚡ ${i+1} / ${as.length}</div>
      <div class="fbar"><i style="animation-duration:5s"></i></div>
      ${eqHtml(a,'+',3,Q)}
      <div id="ask" class="ask"></div>`;
    if(i===0) sayOne('번개처럼 풀어 봐요!');
    p2Ask($('#ask'), a+3, p3Opts(a), async ()=>{ wrong=true; miss.add(a); }).then(async ()=>{
      fillQ(a+3);
      if(!wrong && performance.now()-t0 <= 5000) fast++; else miss.add(a);
      await sayAll(...sentence3(a)); await wait(200); i++; i<as.length ? show() : end();
    });
  }
  function end(){
    const M=[...miss];
    stage.innerHTML = `
      <div class="reward"><div class="medal" aria-hidden="true">⚡</div><h2>번개 ${fast} / ${as.length}!</h2>
        <p class="guide">${M.length ? '느렸거나 틀린 문제예요. 눌러서 한 번 더 들어요.' : '모두 번개처럼 풀었어요!'}</p></div>
      ${M.length ? `<div class="row">${M.map(a=>`<button class="p2chip" data-a="${a}">${a} + 3 = ${a+3}</button>`).join('')}</div>` : ''}
      <div class="row"><button class="big go" id="fin">끝! 🎉</button></div>`;
    stage.querySelectorAll('.p2chip').forEach(b=>b.onclick=()=>sayAll(...sentence3(+b.dataset.a)));
    $('#fin').onclick = ()=>p3Done('flash');
  }
  show();
}

/* 6. 큰 수부터 세기 — small + big (3 + 6): tap the bigger number to start from, the sentence turns into 6 + 3,
      the bunny hops 3 from 6. rounds 1-3 with stones, 4-6 swap only, 7-8 mixed order (3 + b or b + 3) equation only.
      small number is 3 (two rounds use 1 or 2) */
function p3Big(){
  const smalls = shuffle([3,3,3,3,3,3,1,2]);
  const R = smalls.map((s,k)=>{ const b=rint(4,9); return k<6 ? [s,b] : (Math.random()<.5?[s,b]:[b,s]); });
  let i=0;
  const next = ()=>{ i++; i<R.length ? show() : p3Done('big'); };
  const eqv = (x,y,id,r=Q) => `<div class="eq" id="${id}">${x}<span class="op">+</span>${y}<span class="op">=</span>${r}</div>`;
  function show(){
    const [x,y] = R[i], big=Math.max(x,y), small=Math.min(x,y), ans=x+y;
    const say0 = ()=>sayAll(numKo(x), opClip('+',y,true));
    if(i>=6){
      stage.innerHTML = `
        <div class="progress">${i+1} / ${R.length}</div>
        ${chefRow('🐰','더하면 얼마일까요?')}
        <div class="swaprow" id="eqbox">${eqv(x,y,'e0')}</div>
        <div id="peek" class="p3vis"></div>
        <div id="ask" class="ask"></div>`;
      const v = ()=>sayAll('더하면 얼마일까요?', numKo(x), opClip('+',y,true)); v(); $('#again').onclick=v;
      let helped=false;
      p2Ask($('#ask'), ans, shuffle([ans, ans-1, ans+1]), async ()=>{
        if(helped) return sayOne('큰 수에서 출발해요!');
        helped=true; await sayOne('큰 수에서 출발해요!');
        if(x<y){ $('#eqbox').insertAdjacentHTML('beforeend', `<span class="arrow" style="margin:0 10px">➜</span>${eqv(y,x,'e1','?')}`); }
      }).then(async ()=>{ fillQ(ans); await sayAll(numKo(x), opClip('+',y,false), numKo(ans)); await wait(400); next(); });
      return;
    }
    stage.innerHTML = `
      <div class="progress">${i+1} / ${R.length}</div>
      ${chefRow('🐰','어느 수에서 출발할까요?')}
      <div class="swaprow" id="eqbox">${eqv(x,y,'e0')}</div>
      <div class="bigpick" id="pick">
        <button class="card num" data-n="${x}"><span class="tw">${x}</span></button>
        <button class="card num" data-n="${y}"><span class="tw">${y}</span></button>
      </div>
      <div id="vis" class="p3vis"></div>
      <div id="ask" class="ask"></div>
      ${i===0?'<div class="guide">엄마 가이드: 작은 수에서 출발하면 여러 번 뛰어야 해요. 큰 수에서 출발해서 작은 수만큼만 뛰면 쉬워요. 자리를 바꿔도 답은 같아요.</div>':''}`;
    const v = ()=>sayAll(i===0?'큰 수에서 출발하면 쉬워요!':'어느 수에서 출발할까요?', numKo(x), opClip('+',y,true)); v(); $('#again').onclick=v;
    let locked=false;
    stage.querySelectorAll('#pick .card').forEach(c=>c.onclick=async ()=>{
      if(locked || c.classList.contains('wrong')) return;
      if(+c.dataset.n!==big){ c.classList.add('wrong'); bad(c); return sayOne('큰 수에서 출발해요!'); }
      locked=true; c.classList.add('right','start'); good(c); stopVoice();
      if(x<y){
        await wait(300); $('#e0').style.opacity=0; await wait(300);
        $('#eqbox').innerHTML = eqv(big,small,'e0'); $('#e0').classList.add('popin'); tick();
        await sayOne('자리를 바꿔도 답은 같아요!');
      }
      $('#pick').remove();
      if(i<3) $('#vis').innerHTML = p3VisN(big, small);
      const vv = ()=>sayAll(numKo(big), opClip('+',small,true)); vv(); $('#again').onclick=vv;
      await p2Ask($('#ask'), ans, shuffle([ans, ans-1, ans+1]), async n=>{ await sayOne(n<ans ? '조금 더 뛰어요!' : '너무 멀리 뛰었어요!'); });
      fillQ(ans); $('#ask').innerHTML='';
      if(i<3) await hopN(big, small);
      await sayAll(numKo(big), opClip('+',small,false), numKo(ans)); await wait(400); next();
    });
  }
  show();
}
/* stones from the big number, only it labelled; hop `n` times with ①②③ */
function p3VisN(a, n){
  const ns = Array.from({length:n+2}, (_,k)=>a+k);
  return `<div class="pond p4"><div class="stones">${ns.map(m=>`<div class="stone" data-n="${m}"><span class="sn">${m===a?m:''}</span>${m===a?BUN:''}</div>`).join('')}</div></div>`;
}
async function hopN(a, n){
  const bun=$('#roo'); if(!bun) return;
  for(let k=1;k<=n;k++){
    await wait(200);
    const st = stage.querySelector(`.stone[data-n="${a+k}"]`); if(!st) return;
    st.appendChild(bun); tone([[523+k*120,.12]]);
    st.insertAdjacentHTML('beforeend', `<span class="hopn">${HOPN[k-1]}</span>`);
    const sn=st.querySelector('.sn'); sn.textContent=a+k; st.classList.add('lit'); await sayOne(numKo(a+k));
  }
  stage.querySelector(`.stone[data-n="${a+n}"]`).classList.add('on');
}

const P3GAME = {chain:p3Chain, fade:p3Fade, finger:p3Finger, machine:p3Machine, flash:p3Flash, big:p3Big};
MT.splice(MT.findIndex(g=>g.id==='plus2')+1, 0, {id:'plus3', t:'더하기 3 특훈', k:'토순이랑 세 번 깡총', e:'🐰'});
MGAME.plus3 = p3Home;
