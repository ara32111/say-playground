/* ===== 한글 4단계 · 긴 글 읽기 (3단계를 마친 7세) — uses helpers from the main page, hangul.js, vocab.js (bear), read3.js (r3 styles) =====
   data: ko4-data.js (gen_ko4.py). clips: audio/m-shared.js + audio/<unit id>.js (make_audio_ko4.py) */
const K4 = window.KO4DATA || {units:[], planned:[]};
function r4State(){ const ks = koState(); if(!ks.r4) ks.r4 = {done:{}, warm:0}; return ks.r4; }
const KL = {이야기:['📖','이야기글'], 지식:['🔎','지식글'], 소개:['🏷️','소개글'], 일기:['📔','일기'], 편지:['✉️','편지'], 생각:['💭','생각글']};
const kindName = x => (KL[x.kind]||['',x.kind+'글'])[1];
const eul = n => n===2 ? '를' : '을';   // 문단 1을 / 문단 2를 / 문단 3을
const r4Count = u => u.texts.filter(x=>r4State().done[x.id]).length;
const tag4 = t => `<div class="r3q"><span class="tag3">${esc(t)}</span></div>`;
/* 지붕과 기둥: the 중심 문장 holds the paragraph up like a roof on its pillars */
const ROOF = `<div class="r4roof"><div class="rf">🏠 중심 문장 = 지붕</div><div class="pl"><span>도와주는 문장</span><span>도와주는 문장</span></div></div>`;

function r4Home(){
  curLang='ko'; updateBar(); nav('4단계 · 긴 글 읽기', koHome);
  stage.innerHTML = `
    <div class="hero"><h1>긴 글 읽기 📚</h1><p>문단이 여러 개인 글을 읽어요 · 단원을 골라요</p></div>
    <div class="grid2">${K4.units.map((u,i)=>`
      <button class="weekbtn" data-u="${i}"><span class="wem r3num" aria-hidden="true">${u.n}</span>
        <span style="min-width:0"><span class="lbl-s">${u.n} 단원</span><span class="t">${esc(u.t)}</span><span class="k">${esc(u.k)}</span></span>
        <span class="meter">${r4Count(u)===u.texts.length?'🏆':'<b>⭐</b>'}${r4Count(u)}/${u.texts.length}</span></button>`).join('')}
      ${K4.planned.map(p=>`<button class="weekbtn soon" disabled><span class="wem r3num" aria-hidden="true">${p.n}</span>
        <span style="min-width:0"><span class="lbl-s">${p.n} 단원</span><span class="t">${esc(p.t)}</span><span class="k">준비 중</span></span></button>`).join('')}
    </div>`;
  stage.querySelectorAll('.weekbtn[data-u]').forEach(b=>b.onclick=()=>r4Unit(K4.units[+b.dataset.u]));
}

async function r4Unit(u){
  curLang='ko'; updateBar(); nav(`4단계 ${u.n} ${u.t}`, r4Home);
  const title = $('#barName').textContent;
  stage.innerHTML = `<div class="progress">Loading…</div>`;
  await Promise.all([loadAudio('m-shared'), loadAudio(u.id)]);
  if($('#barName').textContent !== title) return;
  const r = r4State();
  stage.innerHTML = `
    <div class="hero"><div class="plates r3num" aria-hidden="true">${u.n}</div><h1>${esc(u.t)}</h1><p>${esc(u.k)} · 글 ${u.texts.length}편</p></div>
    <div class="grid2">
      ${u.warm ? `<button class="stagebtn ${r.warm?'done':''}" id="warmBtn"><span class="num">🔎</span>
        <span style="min-width:0"><span class="t">몸풀기 · 중심 문장 탐정</span><span class="k">문단 하나에서 지붕 문장 찾기</span></span><span class="stk" aria-hidden="true">${r.warm?'⭐':''}</span></button>` : ''}
      ${u.texts.map((x,i)=>`
        <button class="stagebtn ${r.done[x.id]?'done':''}" data-t="${i}"><span class="num">${x.e}</span>
          <span style="min-width:0"><span class="t">${i+1}. ${esc(x.t)}</span><span class="k">${(KL[x.kind]||['📄'])[0]} ${kindName(x)} · 문단 ${x.ps.length}개</span></span>
          <span class="stk" aria-hidden="true">${r.done[x.id]?'⭐':''}</span></button>`).join('')}
    </div>
    <div class="guide">엄마 가이드: ${esc(u.guide)}</div>`;
  if(u.warm) $('#warmBtn').onclick = ()=>r4Warm(u);
  stage.querySelectorAll('.stagebtn[data-t]').forEach(b=>b.onclick=()=>r4Lesson(u, u.texts[+b.dataset.t]));
}

/* ---------- 몸풀기 · 중심 문장 탐정: roof/pillar idea, then 8 one-paragraph rounds ---------- */
function r4Warm(u){
  nav(`${u.t} · 중심 문장 탐정`, ()=>r4Unit(u));
  stage.innerHTML = `${tag4('중심 문장이 뭐예요?')}${ROOF}
    ${bear('문단에서 가장 중요한 문장을 중심 문장이라고 해요. 나머지 문장은 중심 문장을 도와줘요.')}
    <div class="row"><button class="big go" id="nx">찾으러 가기 ➜</button></div>`;
  const intro = ()=>sayAll('문단에서 가장 중요한 문장을 중심 문장이라고 해요.', '나머지 문장은 중심 문장을 도와줘요.');
  intro(); $('#again').onclick = intro;
  const rounds = u.warm.map((w,k)=>({...w,k})); let i=0;   // fixed order: roof first, then a roof at the end
  $('#nx').onclick = ()=>show();
  function show(){
    const w = rounds[i]; let done=false, miss=0;
    stage.innerHTML = `
      <div class="progress">${i+1} / ${rounds.length}</div>
      <div class="plates" aria-hidden="true">🔎 ${w.e}</div>
      <div class="r3text r4one tap">${w.s.map((s,k)=>`<span class="r3s" data-i="${k}">${esc(s)}</span>`).join(' ')}</div>
      ${bear('가장 중요한 문장을 콕 짚어 봐요!')}
      <div class="r3why" id="why" hidden></div>
      <div class="row"><button class="big go" id="nx" hidden>다음 ➜</button></div>`;
    const play = async()=>{ const my=++speakToken; await say('가장 중요한 문장을 콕 짚어 봐요!'); for(const s of w.s){ if(my!==speakToken) return; await wait(250); await say(s); } };
    play(); $('#again').onclick = play;
    stage.querySelectorAll('.r3s').forEach(e=>e.onclick=async ()=>{
      if(done) return;
      if(+e.dataset.i===w.m){
        done=true; good(e); markRoof(stage, w.m);
        $('#why').hidden=false; $('#why').innerHTML = `💡 다른 두 문장은 모두 “${esc(w.s[w.m])}”를 도와줘요.`;
        await sayOne('맞아요! 지붕 문장이에요.'); reveal();
      }else{ bad(e); miss++; sayOne(miss>1 ? '나머지 문장들이 모두 무엇을 말하고 있나요?' : '그 문장은 도와주는 문장이에요. 다시 찾아봐요!'); }
    });
    $('#nx').onclick = ()=>{ addStar(); i++; i<rounds.length ? show() : r4Done(u, null); };
  }
}
/* mark the roof sentence and label the others as pillars */
function markRoof(root, m){
  root.querySelectorAll('.r3s').forEach(z=>{ const k=+z.dataset.i; z.classList.toggle('clue', k===m); z.classList.toggle('pillar', k!==m); });
}

/* ---------- one text: 미리 짐작 → 들어요 → 문단씩 읽기 → 질문 (unit kinds) + 내 생각 → 다시 말해요 ---------- */
function r4Lesson(u, x){
  const back = ()=>r4Unit(u);
  let step = 0;
  const STEPS = ['미리 짐작','들어요','문단씩 읽기', u.qname, '다시 말해요'];
  const flat = x.ps.flatMap((p,pi)=>p.s.map((s,si)=>({s, pi, si})));
  const bar = () => `<div class="r3steps">${STEPS.map((s,k)=>`<span class="${k<step?'ok':k===step?'on':''}">${k+1} ${esc(s)}</span>`).join('')}</div>`;
  const hw = t => { let h = esc(t); (x.hw||[]).forEach(w=>{ h = h.split(esc(w)).join(`<b class="hw">${esc(w)}</b>`); }); return h; };
  /* paragraphs as boxes; sentence spans carry global index g, sentence index i and paragraph p */
  const textBox = (cls='', cur=-1) => { let g=0; return `<div class="r4text ${cls}" id="txt"><div class="r3title">${x.e} ${esc(x.t)} <span class="r3kind">${kindName(x)}</span></div>
    ${x.ps.map((p,pi)=>`<div class="r4p ${pi===cur?'cur':cur>=0?'dim':''}" data-p="${pi}"><span class="pn">문단 ${pi+1}</span><div>${p.s.map((s,si)=>`<span class="r3s" data-g="${g++}" data-i="${si}" data-p="${pi}">${hw(s)}</span>`).join(' ')}</div></div>`).join('')}</div>`; };
  const hl = g => stage.querySelectorAll('.r3s').forEach(e=>e.classList.toggle('on', +e.dataset.g===g));
  async function readRange(from, to){ const my=++speakToken; for(let g=from; g<to; g++){ if(my!==speakToken) return; hl(g); await say(flat[g].s); if(my!==speakToken) return; await wait(300); } hl(-1); }
  const go = fn => { step++; fn(); };
  nav(`${x.t}`, back);

  /* 0. 미리 짐작 */
  let pick = null; const preOpts = shuffle(x.pre.o);
  function s0(){
    stage.innerHTML = `${bar()}
      <div class="r3pre"><span class="em" aria-hidden="true">${x.e}</span><span class="pt">${esc(x.t)}</span><span class="r3kind">${kindName(x)} · 문단 ${x.ps.length}개</span></div>
      ${bear('이번에 나올 내용은 무엇일까요?')}
      <div class="r3picks">${preOpts.map((o,k)=>`<button class="r3pick" data-k="${esc(o)}"><span class="pn">${k+1}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
    const play = ()=>sayOne('이번에 나올 내용은 무엇일까요?'); play(); $('#again').onclick = play;
    stage.querySelectorAll('.r3pick').forEach(b=>b.onclick=async ()=>{
      if(pick) return; pick = b.dataset.k; b.classList.add('chosen'); ding(); addStar();
      await sayOne('좋아요! 읽으면서 확인해 봐요.'); await wait(300); go(s1);
    });
  }
  /* 1. 들어요 */
  function s1(){
    stage.innerHTML = `${bar()}${textBox()}${bear('글을 잘 들어 봐요! 문단이 세 개예요.')}
      <div class="row"><button class="big alt" id="re">🔊 다시 듣기</button><button class="big go" id="nx">다음 ➜</button></div>`;
    const play = async()=>{ await sayOne('글을 잘 들어 봐요! 문단이 세 개예요.'); await readRange(0, flat.length); };
    play(); $('#again').onclick = play; $('#re').onclick = ()=>readRange(0, flat.length);
    $('#nx').onclick = ()=>{ addStar(); go(s2); };
  }
  /* 2. 문단씩 읽기 — the child reads one paragraph aloud, mom ⭕ per paragraph */
  function s2(){
    let p = 0;
    function one(){
      const last = p===x.ps.length-1, from = x.ps.slice(0,p).reduce((a,q)=>a+q.s.length,0);
      stage.innerHTML = `${bar()}${textBox('', p)}${bear(`문단 ${p+1}${eul(p+1)} 소리 내어 읽어 봐요!`)}
        <div class="row"><button class="big alt" id="hear">🔊 들어 보기</button><button class="big go" id="ok">⭕ 잘 읽었어요${last?'!':' · 다음 문단 ➜'}</button></div>
        <p class="guide">아이가 문단을 끝까지 읽으면 엄마가 ⭕를 눌러 주세요</p>`;
      const play = ()=>sayOne(`문단 ${p+1}${eul(p+1)} 소리 내어 읽어 봐요!`); play(); $('#again').onclick = play;
      $('#hear').onclick = ()=>readRange(from, from + x.ps[p].s.length);
      $('#ok').onclick = ()=>{ addStar(); good($('#ok')); if(last){ step++; checkPre(); } else { p++; one(); } };
    }
    one();
  }
  function checkPre(){
    const hit = pick === x.pre.a;
    stage.innerHTML = `${bar()}${tag4('미리 짐작 확인')}${bear('아까 고른 짐작, 맞았을까요?')}
      <div class="r3picks">${preOpts.map((o,k)=>`<div class="r3pick ${o===pick?'chosen':''} ${o===x.pre.a?'answer':''}"><span class="pn">${k+1}</span><span>${esc(o)}</span>${o===pick?'<span class="mine">내 짐작</span>':''}</div>`).join('')}</div>
      <div class="row"><button class="big go" id="nx">질문하러 가기 ➜</button></div>`;
    const play = async()=>{ await sayOne('아까 고른 짐작, 맞았을까요?'); await wait(300); if(hit){ good(stage.querySelector('.r3pick.answer')); await say('짐작이 맞았어요!'); } else { await say('글을 읽고 새로 알게 됐어요!'); } await wait(200); await say(x.pre.a); };
    play(); $('#again').onclick = play;
    $('#nx').onclick = ()=>ask(0);
  }
  /* 3. 질문 — x.qs in order, then 내 생각 */
  function ask(n){
    if(n >= x.qs.length) return mine();
    const q = x.qs[n], next = ()=>ask(n+1);
    ({main:qMain, choice:qChoice, tap:qTap, sort:qSort, sum:qSum})[q.k](q, next);
  }
  const whyBox = `<div class="r3why" id="why" hidden></div><div class="row"><button class="big go" id="nx" hidden>다음 ➜</button></div>`;
  /* the screen may have changed while a voice line was playing: only touch elements that are still there */
  const reveal = () => { const n=$('#nx'); if(n) n.hidden=false; };
  async function showWhy(text){ const w=$('#why'); if(text && w){ w.hidden=false; w.innerHTML = `💡 ${esc(text)}`; await say(text); } reveal(); }
  /* ① 문단마다 지붕 문장 */
  function qMain(q, next){
    const p = q.p, P = x.ps[p]; let done=false, miss=0;
    stage.innerHTML = `${bar()}${tag4(`문단 ${p+1} · 중심 문장`)}${bear(`문단 ${p+1}에서 가장 중요한 문장을 콕 짚어 봐요!`)}${textBox('tap4', p)}${whyBox}`;
    const play = ()=>sayOne(`문단 ${p+1}에서 가장 중요한 문장을 콕 짚어 봐요!`); play(); $('#again').onclick = play;
    const box = stage.querySelector(`.r4p[data-p="${p}"]`);
    box.querySelectorAll('.r3s').forEach(e=>e.onclick=async ()=>{
      if(done) return;
      if(+e.dataset.i===P.m){ done=true; good(e); markRoof(box, P.m); addStar(); await sayOne('맞아요! 지붕 문장이에요.'); await wait(200); await showWhy(P.why); }
      else{ bad(e); miss++; sayOne(miss>1 ? '나머지 문장들이 모두 무엇을 말하고 있나요?' : '그 문장은 도와주는 문장이에요. 다시 찾아봐요!'); }
    });
    $('#nx').onclick = next;
  }
  /* multiple choice; p = paragraph to spotlight, roofs = show the roof sentences of ① */
  function qChoice(q, next){
    const top = q.roofs ? `<div class="r4roofs">${x.ps.map((p,k)=>`<div class="r4mini"><span class="pn">문단 ${k+1}</span>${esc(p.s[p.m])}</div>`).join('')}</div>`
              : q.p!=null ? textBox('', q.p) : textBox('mini');
    stage.innerHTML = `${bar()}${tag4(q.p!=null ? `문단 ${q.p+1} · ${q.lab}` : q.lab)}${bear(esc(q.q))}${top}
      <div class="cards three">${shuffle(q.o).map(o=>`<button class="card wordonly" data-k="${esc(o)}"><span class="tw ko-w r3opt">${esc(o)}</span></button>`).join('')}</div>${whyBox}`;
    const play = ()=>sayAll(...(q.intro?[q.intro]:[]), q.q); play(); $('#again').onclick = play;
    let locked=false;
    stage.querySelectorAll('.card').forEach(c=>c.onclick=async ()=>{
      if(locked || c.classList.contains('wrong')) return;
      if(c.dataset.k===q.a){
        locked=true; c.classList.add('right'); good(c); addStar(); await sayOne(q.a);
        if(q.why){ await wait(200); await showWhy(q.why); } else { await wait(400); next(); }
      } else { c.classList.add('wrong'); bad(c); sayOne(q.hint || '다시 생각해 봐요!'); }
    });
    $('#nx').onclick = next;
  }
  /* tap a sentence anywhere in the text (단서 · 생각 · 문제가 풀린 문장) */
  function qTap(q, next){
    let done=false;
    stage.innerHTML = `${bar()}${tag4(q.lab)}${bear(esc(q.q))}${textBox('tapall')}${whyBox}`;
    const play = ()=>sayOne(q.q); play(); $('#again').onclick = play;
    stage.querySelectorAll('.r3s').forEach(e=>e.onclick=async ()=>{
      if(done) return;
      if(q.at.includes(+e.dataset.g)){
        done=true; good(e); addStar();
        stage.querySelectorAll('.r3s').forEach(z=>z.classList.toggle('clue', q.at.includes(+z.dataset.g)));
        await sayOne('맞아요!'); await wait(200); await showWhy(q.why);
      } else { bad(e); sayOne('다시 찾아봐요!'); }
    });
    $('#nx').onclick = next;
  }
  /* sort cards one by one into the category boxes (처음/가운데/끝 · ○만/둘 다/○만 · 사실/생각) */
  function qSort(q, next){
    const items = shuffle(q.items.map(([t,c])=>({t,c}))); let i=0, busy=false;
    stage.innerHTML = `${bar()}${tag4(q.lab)}${bear(esc(q.q))}
      <div class="r4sortq" id="cur"></div>
      <div class="r4bins c${q.cats.length}">${q.cats.map((c,k)=>`<div class="r4bin"><button class="big alt r4binb" data-c="${k}">${esc(c)}</button><div class="r4binl" id="bin${k}"></div></div>`).join('')}</div>${whyBox}`;
    const showItem = ()=>{ $('#cur').innerHTML = `<span class="r4card popin">${esc(items[i].t)}</span>`; sayOne(items[i].t); };
    const play = async()=>{ await sayOne(q.q); if(i<items.length){ await wait(200); await say(items[i].t); } }; $('#again').onclick = play;
    (async()=>{ await sayOne(q.q); await wait(200); showItem(); })();
    stage.querySelectorAll('.r4binb').forEach(b=>b.onclick=async ()=>{
      if(busy || i>=items.length || !$('#cur').firstChild) return;
      const it = items[i];
      if(+b.dataset.c===it.c){
        busy=true; good(b); $('#bin'+it.c).insertAdjacentHTML('beforeend', `<span class="r4chip popin">${esc(it.t)}</span>`); i++;
        if(i<items.length){ await wait(350); showItem(); busy=false; }
        else { const c=$('#cur'); if(c) c.innerHTML=''; addStar(); await sayOne('잘 나누었어요!'); reveal(); busy=false; }
      } else { bad(b); sayOne('다시 생각해 봐요!'); }
    });
    $('#nx').onclick = next;
  }
  /* put the three paragraph points in order: the summary */
  function qSum(q, next){
    let at = 0;
    stage.innerHTML = `${bar()}${tag4('세 문장으로 줄이기')}${bear('문단마다 중요한 말을 차례대로 놓아 봐요!')}
      <div class="r3slots">${x.ps.map((_,k)=>`<div class="r3slot" id="sl${k}"><span class="sn">문단 ${k+1}</span></div>`).join('')}</div>
      <div class="r3tiles">${shuffle(x.ps.map((p,k)=>({k,t:p.pt}))).map(it=>`<button class="r3tile" data-k="${it.k}"><span>${esc(it.t)}</span></button>`).join('')}</div>${whyBox}`;
    const play = ()=>sayOne('문단마다 중요한 말을 차례대로 놓아 봐요!'); play(); $('#again').onclick = play;
    stage.querySelectorAll('.r3tile').forEach(b=>b.onclick=async ()=>{
      if(b.disabled) return;
      const k = +b.dataset.k;
      if(k===at){
        b.disabled=true; b.classList.add('used'); good(b);
        const sl=$('#sl'+at); sl.classList.add('on'); sl.innerHTML = `<span class="sn">문단 ${at+1}</span><span>${esc(x.ps[at].pt)}</span>`;
        at++;
        if(at===x.ps.length){
          addStar(); await wait(200); { const w=$('#why'); if(w){ w.hidden=false; w.innerHTML = '💡 긴 글도 문단마다 중요한 말만 모으면 짧게 줄여 말할 수 있어요.'; } }
          await sayAll('잘 만들었어요! 이 글을 줄이면 이렇게 돼요.', ...x.ps.map(p=>p.pt)); reveal();
        } else sayOne(x.ps[k].pt);
      } else { bad(b); sayOne(`문단 ${at+1}${eul(at+1)} 다시 떠올려 봐요!`); }
    });
    $('#nx').onclick = next;
  }
  function mine(){
    stage.innerHTML = `${bar()}${tag4('내 생각')}
      <div class="plates" aria-hidden="true">👩‍👧 💬</div>${bear(esc(x.q3))}
      <p class="guide">정답은 없어요. 엄마랑 이야기를 나눈 다음 눌러요</p>
      <div class="row"><button class="big go" id="nx">다 말했어요 ➜</button></div>`;
    const play = ()=>sayAll('엄마랑 이야기해 봐요!', x.q3); play(); $('#again').onclick = play;
    $('#nx').onclick = ()=>{ addStar(); go(s5); };
  }
  /* 4. 다시 말해요 — text hidden; mom ticks each paragraph point the child covered */
  function s5(){
    stage.innerHTML = `${bar()}<div class="plates" aria-hidden="true">${x.e} 🗣️</div>
      ${bear('글을 덮고 엄마한테 문단 차례대로 다시 말해 줘요!')}
      <div class="r3retell">${x.ps.map((p,k)=>`<button class="r3pt" data-k="${k}"><span class="ck">○</span><span><b class="r4n">문단 ${k+1}</b> ${esc(p.pt)}</span></button>`).join('')}</div>
      <p class="guide">아이가 말한 것을 엄마가 눌러 주세요 · <button class="small" id="peek">📄 글 보기</button></p>
      <div id="peekBox" hidden>${textBox('mini')}</div>
      <div class="row"><button class="big go" id="fin">끝! 🎉</button></div>`;
    const play = ()=>sayOne('글을 덮고 엄마한테 문단 차례대로 다시 말해 줘요!'); play(); $('#again').onclick = play;
    stage.querySelectorAll('.r3pt').forEach(b=>b.onclick=()=>{ if(b.classList.contains('on')) return; b.classList.add('on'); b.querySelector('.ck').textContent='✔'; ding(); sayOne(x.ps[+b.dataset.k].pt); });
    $('#peek').onclick = ()=>{ $('#peekBox').hidden = !$('#peekBox').hidden; };
    $('#fin').onclick = ()=>r4Done(u, x);
  }
  s0();
}

function r4Done(u, x){
  const r = r4State(); if(x) r.done[x.id] = true; else r.warm = (r.warm||0) + 1; addStar(3); save();
  const all = x && u.texts.every(t=>r.done[t.id]);
  stage.innerHTML = `
    <div class="reward"><div class="medal" aria-hidden="true">${all?'🏆':(x?x.e:'🔎')}</div>
      <h2>잘했어요, <span id="rwName"></span>!</h2>
      <p class="guide">${all?`“${esc(u.t)}” 단원의 글을 모두 읽어서 트로피를 받았어요!`:x?`“${esc(x.t)}” 글을 끝까지 읽었어요!`:'중심 문장 탐정 끝! 이제 긴 글에서 찾아봐요.'}</p></div>
    <div class="row"><button class="big alt" id="toU">⬅️ ${esc(u.t)}</button>${!all ? `<button class="big go" id="nextT">${x?'다음 글':'첫 번째 글'} ➜</button>` : ''}</div>`;
  $('#rwName').textContent = state.name;
  fanfare(); burst(innerWidth/2, innerHeight/2, '⭐🎉🏠📚');
  koPraise(); $('#toU').onclick = ()=>r4Unit(u);
  if($('#nextT')){ const nx = u.texts.find(t=>!r.done[t.id]) || u.texts[0]; $('#nextT').onclick = ()=>r4Lesson(u, nx); }
}

(()=>{ const st = document.createElement('style'); st.textContent = `
.r4text{background:var(--card);border-radius:28px;box-shadow:var(--shadow);padding:clamp(16px,3vmin,28px) clamp(18px,3.4vmin,34px);max-width:min(820px,100%);box-sizing:border-box;font-family:var(--f-ko);font-size:clamp(21px,3.5vmin,30px);line-height:1.7;text-align:left;word-break:keep-all;display:flex;flex-direction:column;gap:10px}
.r4text.mini{font-size:clamp(17px,2.6vmin,22px)}
.r4p{display:flex;gap:12px;align-items:flex-start;border-radius:18px;padding:6px 10px;transition:opacity .25s,background .25s}
.r4p .pn{flex:none;font-size:14px;font-weight:700;color:#fff;background:var(--ink-soft);border-radius:999px;padding:3px 10px;margin-top:.45em;white-space:nowrap}
.r4p.cur{background:#FFF8DF}.r4p.cur .pn{background:var(--berry)}
.r4p.dim{opacity:.35}
.r4text.tap4 .r4p.cur .r3s{cursor:pointer;background:rgba(91,184,255,.12);box-decoration-break:clone;-webkit-box-decoration-break:clone}
.r3s.pillar{text-decoration:underline 2px dotted var(--ink-soft);text-underline-offset:6px}
.r4one{font-size:clamp(24px,4vmin,34px)}
.r4one .r3s{cursor:pointer;background:rgba(91,184,255,.12)}
.r4roof{display:flex;flex-direction:column;align-items:center;gap:6px;font-family:var(--f-ko)}
.r4roof .rf{background:#FFE58A;border:3px solid #F2B705;border-radius:16px 16px 6px 6px;padding:10px 26px;font-size:clamp(20px,3.4vmin,28px)}
.r4roof .pl{display:flex;gap:clamp(30px,8vmin,80px)}
.r4roof .pl span{background:var(--card);box-shadow:var(--shadow);border-radius:10px;padding:18px 10px;writing-mode:vertical-rl;font-size:clamp(15px,2.4vmin,19px);color:var(--ink-soft)}
.r4roofs{display:flex;flex-direction:column;gap:8px;width:min(760px,100%)}
.r4mini{background:#FFF4CC;border-radius:16px;padding:10px 16px;font-family:var(--f-ko);font-size:clamp(18px,3vmin,24px);text-align:left;display:flex;gap:10px;align-items:center;word-break:keep-all}
.r4mini .pn,.r4n{flex:none;font-size:13px;font-weight:700;color:#fff;background:var(--berry);border-radius:999px;padding:2px 9px;font-family:var(--f-ko)}
.r3slot .sn{white-space:nowrap}
.r4text.tapall .r3s{cursor:pointer;background:rgba(91,184,255,.12);box-decoration-break:clone;-webkit-box-decoration-break:clone}
.hw{font-weight:700;color:var(--berry);text-decoration:underline 3px;text-underline-offset:5px}
.r4sortq{min-height:clamp(70px,12vmin,96px);display:flex;align-items:center;justify-content:center;width:min(760px,100%)}
.r4card{background:#FFF4CC;border:3px solid #F2B705;border-radius:20px;padding:14px 22px;font-family:var(--f-ko);font-size:clamp(21px,3.6vmin,30px);word-break:keep-all;box-shadow:var(--shadow)}
.r4bins{display:grid;gap:12px;width:min(820px,100%)}.r4bins.c2{grid-template-columns:1fr 1fr}.r4bins.c3{grid-template-columns:1fr 1fr 1fr}
.r4bin{display:flex;flex-direction:column;gap:8px;background:rgba(255,253,247,.55);border-radius:22px;padding:10px;min-width:0}
.r4binb{width:100%;padding:12px 8px!important;font-family:var(--f-ko)!important;font-size:clamp(18px,3vmin,24px)!important;white-space:nowrap}
.r4binl{display:flex;flex-direction:column;gap:6px;min-height:40px}
.r4chip{background:#DDF6E7;border-radius:12px;padding:6px 10px;font-family:var(--f-ko);font-size:clamp(14px,2.3vmin,18px);text-align:left;word-break:keep-all}
:root[data-device="phone"] .r4binb{font-size:15px!important;padding:10px 4px!important}
:root[data-device="phone"] .r4bins{gap:6px}
:root[data-device="phone"] .r4bin{padding:6px}
:root[data-device="phone"] .r4p{flex-direction:column;gap:2px;padding:6px}
:root[data-device="phone"] .r4p .pn{margin-top:0}
:root[data-device="phone"] .r4text{font-size:19px}
`; document.head.appendChild(st); })();
