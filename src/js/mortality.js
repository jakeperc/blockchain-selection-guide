/* ============ MORTALITY MODEL — rendering & scoring ============ */
let mortA=new Array(MORTQ.length).fill(-1);
let mortWasComplete=false;

/* Below 920px the verdict panel stacks under nine questions — roughly three
   thousand pixels below the last answer. Once the set is complete, bring it to
   the reader rather than making them hunt for it. Wide layouts already show the
   panel alongside, so they are left alone. */
function mortReveal(){
  try{
    if(window.innerWidth>=920)return;
    const panel=$('.mort-side');
    if(!panel||!panel.getBoundingClientRect||!window.scrollTo)return;
    const nav=document.querySelector('nav.stick');
    const navH=(nav&&nav.offsetHeight)||56;
    const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top:window.pageYOffset+panel.getBoundingClientRect().top-navH-12,
      behavior:reduce?'auto':'smooth',
    });
  }catch(e){}
}

function renderMort(){
  $('#mortQs').innerHTML=MORTQ.map((q,i)=>{
    const opts=q.o.map((o,j)=>
      `<button class="mopt rk${o.r}" data-q="${i}" data-o="${j}" aria-pressed="false">
        <span class="mr rk${o.r}">+${o.r}</span><span>${o.t}</span></button>`).join('');
    return `<div class="mq"><div class="mq-t"><span class="mqn">${String(i+1).padStart(2,'0')}</span>${q.q}</div>
      <div class="mq-h">${q.h}</div><div class="mq-opts">${opts}</div></div>`;
  }).join('');
  $$('#mortQs .mopt').forEach(b=>b.addEventListener('click',()=>{
    const qi=+b.dataset.q, oi=+b.dataset.o;
    mortA[qi]=oi;
    $$(`#mortQs .mopt[data-q="${qi}"]`).forEach(x=>{
      const on=x===b; x.classList.toggle('on',on); x.setAttribute('aria-pressed',on);
    });
    updateMort();
  }));
  $('#mortReset').addEventListener('click',()=>{
    mortA=new Array(MORTQ.length).fill(-1);
    $$('#mortQs .mopt').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});
    updateMort();
  });
  $('#mortPrint').addEventListener('click',()=>{try{window.print();}catch(e){}});
  updateMort();
}

/* One-tap demos. 'tradelens' replays the real coded case — the nearest-match
   list then finds TradeLens itself, which doubles as a transparency check on
   the coding. 'consortium' is a hypothetical composite (not one of the 14):
   competitors co-funding shared rails, pilot money, voluntary joining. */
const MORT_PRESETS={
  tradelens:()=>CASES.find(c=>c.n==='TradeLens').a,
  consortium:()=>[3,3,3,3,3,2,2,3,1],
};
function mortPreset(key){
  const get=MORT_PRESETS[key]; if(!get)return;
  mortSetAnswers(get());
}

/* Masthead CTA: the 30-second path. Fire the preset first, then scroll —
   but only on wide screens. Below 920px mortSetAnswers→mortReveal already
   scrolls to the panel, and a second scroll here would fight it. */
function demoRun(){
  mortPreset('tradelens');
  if(window.innerWidth<920)return;
  try{
    const t=$('#mortality');
    const nav=document.querySelector('nav.stick');
    window.scrollTo({
      top:t.getBoundingClientRect().top+window.pageYOffset-((nav&&nav.offsetHeight)||56)-10,
      behavior:(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)?'auto':'smooth',
    });
  }catch(e){}
}
/* Shared by presets and the ?m= deep link: select the given option indices
   through the same DOM state a human click produces. Bulk jumps roll the
   score number up (mortTweenFrom); single answers snap as before. */
function mortSetAnswers(a){
  mortTweenFrom=mortA.reduce((t,ai,i)=>t+(ai>=0?MORTQ[i].o[ai].r:0),0);
  mortA=a.slice(0,MORTQ.length);
  $$('#mortQs .mopt').forEach(x=>{
    const on=+x.dataset.o===mortA[+x.dataset.q];
    x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);
  });
  updateMort();
}

/* Count-up on the headline number. Only bulk jumps animate; reduced-motion
   and rAF-less environments always get the final value immediately. */
let mortTweenFrom=null,mortTweenRAF=0,mortTweenTO=0;
function mortShowScore(score){
  const el=$('#mortVal');
  if(mortTweenRAF)cancelAnimationFrame(mortTweenRAF);
  clearTimeout(mortTweenTO);
  const from=mortTweenFrom; mortTweenFrom=null;
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const set=v=>{el.innerHTML=`${v} <small>/ ${MORTMAX}</small>`;};
  if(from==null||from===score||reduce||!window.requestAnimationFrame){set(score);return;}
  const dur=480,t0=performance.now();
  const step=t=>{
    const k=Math.min(1,(t-t0)/dur);
    set(Math.round(from+(score-from)*(1-Math.pow(1-k,3))));
    if(k<1)mortTweenRAF=requestAnimationFrame(step);else mortTweenRAF=0;
  };
  mortTweenRAF=requestAnimationFrame(step);
  /* rAF is suspended in a backgrounded or non-compositing tab, which would
     strand the headline at its previous value — a wrong number sitting beside
     a correct band. The roll-up is decoration; the score is not. */
  mortTweenTO=setTimeout(()=>{
    if(mortTweenRAF){cancelAnimationFrame(mortTweenRAF);mortTweenRAF=0;}
    set(score);
  },dur+150);
}

function updateMort(){
  const done=mortA.filter(a=>a>=0).length;
  const score=mortA.reduce((t,a,i)=>t+(a>=0?MORTQ[i].o[a].r:0),0);
  $('#mortNeedle').style.left=(score/MORTMAX*100)+'%';
  $('#mortReset').hidden=done===0;

  // Phone-only running score pinned under the nav.
  $('#mortBarVal').innerHTML=`${score}<small>/${MORTMAX}</small>`;
  $('#mortBarNeedle').style.left=(score/MORTMAX*100)+'%';
  $('#mortBarProg').textContent=`${done}/${MORTQ.length}`;

  // Drop the reader onto the calibration strip once all nine are answered.
  if(typeof stripYou==='function')stripYou(done===MORTQ.length?score:null);

  // Shareability: the copy button and the address bar carry the full answer
  // set once — and only once — the assessment is complete.
  const ms=$('#mortShare');
  if(ms){
    ms.hidden=done!==MORTQ.length;
    if(done===MORTQ.length)ms.dataset.v=mortA.join('');
  }
  const mp=$('#mortPrint');
  if(mp)mp.hidden=done!==MORTQ.length;
  shareSync('m',done===MORTQ.length?mortA.join(''):null);

  const complete=done===MORTQ.length;
  if(complete&&!mortWasComplete)mortReveal();
  mortWasComplete=complete;

  if(done<MORTQ.length){
    mortShowScore(score);
    $('#mortStamp').innerHTML='';
    /* Nobody evaluating this page will answer nine questions cold — the
       presets let the model demonstrate itself in one tap. */
    const presets=done===0?`<div class="mort-demo">
        <div class="mort-h" style="margin-top:14px">Or watch it run</div>
        <button class="mort-preset" data-preset="tradelens">▸ Load a real case: <b>TradeLens</b><small>Maersk-scale funding, working software — replay its actual profile</small></button>
        <button class="mort-preset" data-preset="consortium">▸ Load a hypothetical: <b>typical consortium pilot</b><small>the structure most 2017–2020 projects shared</small></button>
      </div>`:'';
    $('#mortOut').innerHTML=`<p class="mort-empty"><b>${done} of ${MORTQ.length} answered.</b> The score updates as you go; the diagnosis and the closest historical matches appear once all nine are in.</p>${presets}`;
    $$('#mortOut .mort-preset').forEach(b=>b.addEventListener('click',()=>mortPreset(b.dataset.preset)));
    return;
  }

  const band=bandFor(score);
  mortShowScore(score);
  $('#mortStamp').innerHTML=`<span class="stamp ${band.cls}">${band.name}</span>`;

  // nearest historical profiles by summed per-factor risk distance
  const near=CASES.map(c=>({c,d:c.a.reduce((t,ai,i)=>t+Math.abs(MORTQ[i].o[ai].r-MORTQ[i].o[mortA[i]].r),0)}))
                  .sort((a,b)=>a.d-b.d).slice(0,2);
  const matches=near.map(({c})=>`<div class="mort-match"><div class="mm-top">
      <span class="mm-n">${esc(c.n)}</span>
      <span class="tag ${c.fate==='dead'?'dead':'live'}">${c.fate==='dead'?'Shut down':'Still running'}</span></div>
      <div class="mq-h" style="margin:0 0 4px">${c.s}</div><p>${c.w}</p></div>`).join('');

  const risks=mortA.map((a,i)=>({q:MORTQ[i],o:MORTQ[i].o[a],i}))
                   .filter(x=>x.o.r>=2).sort((a,b)=>b.o.r-a.o.r);
  const riskHtml=risks.length
    ? risks.map(x=>`<div class="mort-risk">
        <div class="mrq">Factor ${String(x.i+1).padStart(2,'0')} · +${x.o.r}</div>
        <div class="mra">${x.o.t}</div><div class="mrf">${x.o.fix}</div></div>`).join('')
    : `<div class="mort-clean">No individual factor scored in the danger range. That is rare — five of the fourteen documented cases had at least four. Re-read factor 01 and factor 07 with a sceptic before you accept this result.</div>`;

  /* Converse of the wizard's nudge: if they diagnosed the structure without
     ever choosing rails, point back. Hidden once the wizard has a verdict. */
  const backToWiz=wizI>=WIZQ.length?'':
    `<a class="nextstep" href="#wizard">Haven’t chosen rails yet? Start with the Problem Selector →</a>`;

  $('#mortOut').innerHTML=`
    <div class="mort-band"><p class="lede">${band.lede}</p></div>
    ${backToWiz}
    <div class="mort-h">Closest documented profiles</div>${matches}
    <div class="mort-h">${risks.length?'Your highest-risk factors':'Findings'}</div>${riskHtml}`;
}
