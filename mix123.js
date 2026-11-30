/* ===== 더하기 1·2·3 섞어 풀기 (복습) — +1 🐸 / +2 🦘 / +3 🐰 mixed at random, equation only.
   a wrong tap shows a stone peek (start number only) and the friend hops b times with ①②③, then try again.
   end screen: score per +1/+2/+3 and the missed problems, with "틀린 문제 다시".
   uses math.js (MT, MGAME, numKo, opClip, chefRow, eqHtml, Q, numCards, maReward, rint, tick) + plus2.js (p2Ask, fillQ)
   Clips: audio/ma.js + audio/mx.js */
document.head.insertAdjacentHTML('beforeend', `<style>
.mxbadge{display:inline-flex;align-items:center;gap:8px;font-family:var(--f-display);font-weight:700;font-size:clamp(22px,4vmin,30px);border-radius:999px;padding:4px 18px;box-shadow:var(--shadow);background:var(--card)}
.mxbadge.b1{background:#DFF3D3}.mxbadge.b2{background:#FFE7C2}.mxbadge.b3{background:#FCE3EC}
.mxscore{display:flex;gap:clamp(10px,3vmin,22px);justify-content:center;flex-wrap:wrap}
.mxs{background:var(--card);border-radius:22px;box-shadow:var(--shadow);padding:10px 18px;display:flex;flex-direction:column;align-items:center;min-width:96px}
.mxs .e{font-size:clamp(34px,6vmin,48px);line-height:1}
.mxs .l{font-family:var(--f-display);font-weight:700;font-size:20px;color:var(--ink-soft)}
.mxs .v{font-family:var(--f-display);font-weight:700;font-size:clamp(26px,5vmin,36px)}
.mxs.weak{outline:4px solid var(--berry)}
</style>`);

const MXF = {1:'🐸', 2:'🦘', 3:'🐰'};
const MXHOP = ['①','②','③'];
/* 12 problems: four each of +1, +2, +3, shuffled so the same +b never comes three times in a row; start 0-17 */
function mxPlan(n=12){
  let bs;
  do{ bs = shuffle([...Array(n/3).fill(1), ...Array(n/3).fill(2), ...Array(n/3).fill(3)]); }
  while(bs.some((b,k)=>k>=2 && b===bs[k-1] && b===bs[k-2]));
  let prev=-1;
  return bs.map(b=>{ let a; do{ a=rint(0,17); }while(a===prev); prev=a; return [a,b]; });
}
/* answer options: the right one + one hop short + one hop long (or a different +b) */
function mxOpts(a,b){
  const ans=a+b, near=[ans-1, ans+1, a+1, a+2, a+3].filter(x=>x!==ans && x>a);
  return shuffle([ans, ...shuffle([...new Set(near)]).slice(0,2)]);
}
const mxPeek = (a,face) => `<div class="pond p4"><div class="stones">${[0,1,2,3].map(k=>`<div class="stone" data-n="${a+k}"><span class="sn">${k===0?a:''}</span>${k===0?`<span class="frog" id="mxf">${face==='🦘'?'<span class="flip">🦘</span>':face}</span>`:''}</div>`).join('')}</div></div>`;
async function mxHop(a,b){
  const f=$('#mxf'); if(!f) return;
  for(let k=1;k<=b;k++){
    await wait(260);
    const st=stage.querySelector(`.stone[data-n="${a+k}"]`); if(!st) return;
    st.appendChild(f); tone([[523+k*120,.12]]);
    st.insertAdjacentHTML('beforeend', `<span class="hopn">${MXHOP[k-1]}</span>`);
  }
}

function maMix(){ mxRun(mxPlan(), false); }
function mxRun(plan, again){
  let i=0; const miss=[], wrongBy={1:0,2:0,3:0};
  function show(){
    const [a,b] = plan[i], ans=a+b, face=MXF[b];
    stage.innerHTML = `
      <div class="progress">${again?'🔁 ':''}${i+1} / ${plan.length}</div>
      ${chefRow(face, i===0 ? (again?'틀린 문제를 다시 풀어 봐요!':'섞어서 풀어 봐요!') : '더하면 얼마일까요?')}
      <span class="mxbadge b${b}">${face} +${b}</span>
      ${eqHtml(a,'+',b,Q)}
      <div id="peek" class="p3vis"></div>
      <div id="ask" class="ask"></div>`;
    const first = again?'틀린 문제를 다시 풀어 봐요!':'섞어서 풀어 봐요!';
    const v = ()=>sayAll(...(i===0?[first]:[]), numKo(a), opClip('+',b,true)); v(); $('#again').onclick=v;
    let wrong=false;
    p2Ask($('#ask'), ans, mxOpts(a,b), async n=>{
      if(!wrong){ wrong=true; wrongBy[b]++; miss.push([a,b]); }
      $('#peek').innerHTML = mxPeek(a, face);
      await Promise.all([sayOne(n<ans?'조금 더 뛰어요!':'너무 멀리 뛰었어요!'), mxHop(a,b)]);
      await wait(800); $('#peek').innerHTML='';
    }).then(async ()=>{
      $('#peek').innerHTML=''; fillQ(ans);
      await sayAll(numKo(a), opClip('+',b,false), numKo(ans)); await wait(350);
      i++; i<plan.length ? show() : end();
    });
  }
  function end(){
    const per = b => plan.filter(p=>p[1]===b).length;
    const worst = Math.max(...[1,2,3].map(b=>wrongBy[b]));
    stage.innerHTML = `
      <div class="reward"><div class="medal" aria-hidden="true">${miss.length?'🎯':'🏅'}</div>
        <h2>${plan.length-miss.length} / ${plan.length}!</h2></div>
      <div class="mxscore">${[1,2,3].filter(b=>per(b)).map(b=>`
        <div class="mxs ${worst>0 && wrongBy[b]===worst?'weak':''}"><span class="e">${MXF[b]}</span><span class="l">+${b}</span><span class="v">${per(b)-wrongBy[b]} / ${per(b)}</span></div>`).join('')}</div>
      ${miss.length ? `<p class="guide">엄마 가이드: 빨간 테두리가 가장 많이 틀린 수예요. 아래 문제를 누르면 다시 들어요.${worst>=2?' 같은 수를 2번 이상 틀렸다면 그 특훈으로 돌아가 보세요.':''}</p>
        <div class="row">${miss.map(([a,b])=>`<button class="p2chip" data-a="${a}" data-b="${b}">${a} + ${b} = ${a+b}</button>`).join('')}</div>` : '<p class="guide">하나도 안 틀렸어요! 더하기 1, 2, 3 모두 머릿속으로 할 수 있어요.</p>'}
      <div class="row">${miss.length?'<button class="big alt" id="redo">🔁 틀린 문제 다시</button>':''}<button class="big go" id="fin">끝! 🎉</button></div>`;
    stage.querySelectorAll('.p2chip').forEach(c=>c.onclick=()=>{ const a=+c.dataset.a, b=+c.dataset.b; sayAll(numKo(a), opClip('+',b,false), numKo(a+b)); });
    if(miss.length) $('#redo').onclick = ()=>mxRun(shuffle(miss), true);
    $('#fin').onclick = ()=>maReward('mix123');
    fanfare();
  }
  show();
}

async function mxStart(){
  maNav('mix123'); const title=$('#barName').textContent;
  stage.innerHTML = `<div class="progress">Loading…</div>`;
  await Promise.all([loadAudio('ma'), loadAudio('mx')]);
  if($('#barName').textContent !== title) return;
  maMix();
}
MT.splice(MT.findIndex(g=>g.id==='plus3')+1, 0, {id:'mix123', t:'더하기 1·2·3 복습', k:'🐸🦘🐰 섞어서 풀기', e:'🎲'});
MGAME.mix123 = maMix;
/* maStart loads only ma.js; wrap so mx.js clips are there too */
const _maStart = maStart;
maStart = id => id==='mix123' ? mxStart() : _maStart(id);
