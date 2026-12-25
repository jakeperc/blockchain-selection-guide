/* ============ EVIDENCE CHARTS ============
   Three visual arguments, each derived live from CASES/MORTQ — the same arrays
   the model scores against — so chart and model cannot drift apart.
   All plain HTML/CSS (positioned dots, percentage bars): inherits the theme,
   scales with the viewport, and needs no layout APIs the test DOM lacks.

   CASES[].a holds OPTION INDICES, not risk values. Score through the options,
   exactly as updateMort() does, or every number here is silently wrong.      */
const evScore=c=>c.a.reduce((t,ai,i)=>t+MORTQ[i].o[ai].r,0);
const evMedian=xs=>{const s=[...xs].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};

/* Published in captions and asserted by the test suite against the numbers the
   prose states as fact (21 / 8). If these drift, the build should fail. */
const EVSTATS={
  dead:evMedian(CASES.filter(c=>c.fate==='dead').map(evScore)),
  live:evMedian(CASES.filter(c=>c.fate==='live').map(evScore)),
};

/* Shared detail slot: same pattern as the matrix note. */
function evNote(id,html){const n=$(id);if(n)n.innerHTML=html;}
const evCaseLine=c=>`<b>${esc(c.n)}</b> <span class="ev-dim">· ${esc(c.s)} · scores ${evScore(c)}</span><br>${c.w}`;

/* ---- 1. Calibration strip: all 14 cases on the 0–27 axis ---- */
function renderStrip(){
  const host=$('#calibStrip'); if(!host)return;
  const lane=(fate)=>{
    const cs=CASES.map((c,i)=>({c,i})).filter(o=>o.c.fate===fate)
                  .sort((a,b)=>evScore(a.c)-evScore(b.c));
    const seen={};
    return cs.map(({c,i})=>{
      const sc=evScore(c);
      const stack=seen[sc]=(seen[sc]||0)+1; // collide → stack outward
      return `<button class="sdot ${fate}" style="left:${(sc/MORTMAX*100).toFixed(2)}%;--stk:${stack-1}"
        data-ci="${i}" aria-label="${esc(c.n)}: score ${sc} of ${MORTMAX}, ${fate==='dead'?'shut down':'still running'}">
        ${fate==='dead'?'✕':''}</button>`;
    }).join('');
  };
  host.innerHTML=`
    <div class="ev-t">Structure separated the dead from the living</div>
    <div class="ev-h">All fourteen documented cases, scored on the same nine factors you answer above.
      <span class="ev-dim">✕ shut down · ● still running · tap any marker.</span></div>
    <div class="strip" role="group" aria-label="Calibration chart: fourteen cases positioned on the 0 to 27 structural risk scale. Failures cluster high, survivors low.">
      <div class="strip-lane lane-dead">${lane('dead')}</div>
      <div class="strip-axis">
        <i class="smed" style="left:${(EVSTATS.live/MORTMAX*100).toFixed(2)}%"><span>survivor median ${EVSTATS.live}</span></i>
        <i class="smed smed-d" style="left:${(EVSTATS.dead/MORTMAX*100).toFixed(2)}%"><span>failure median ${EVSTATS.dead}</span></i>
        <b class="strip-you" id="stripYou" hidden><span id="stripYouLbl">YOU</span></b>
      </div>
      <div class="strip-lane lane-live">${lane('live')}</div>
      <div class="strip-scale"><span>0</span><span class="ev-dim">structural risk →</span><span>${MORTMAX}</span></div>
    </div>
    <div class="ev-note" id="stripNote" aria-live="polite"><span class="ev-dim">The gap between the two medians is the whole model. Tap a marker for the story behind it.</span></div>`;
  $$('#calibStrip .sdot').forEach(d=>d.addEventListener('click',()=>{
    $$('#calibStrip .sdot.sel').forEach(x=>x.classList.remove('sel'));
    d.classList.add('sel');
    evNote('#stripNote',evCaseLine(CASES[+d.dataset.ci]));
  }));
}

/* Called by updateMort() — drops the reader's own score onto the strip. */
function stripYou(score){
  const you=$('#stripYou'); if(!you)return;
  if(score==null){you.hidden=true;return;}
  you.hidden=false;
  you.style.left=(score/MORTMAX*100).toFixed(2)+'%';
  $('#stripYouLbl').textContent=`YOU · ${score}`;
}

/* ---- 2. Lifespan timeline: the consortium era, year by year ---- */
function renderTimeline(){
  const host=$('#gyTimeline'); if(!host)return;
  const Y0=2015,Y1=2026,SPAN=Y1-Y0;
  const px=y=>((y-Y0)/SPAN*100).toFixed(2);
  const rows=CASES.map((c,i)=>({c,i})).filter(o=>o.c.y0)
    .sort((a,b)=>a.c.y0-b.c.y0||a.c.n.localeCompare(b.c.n));
  const yearTicks=[];
  for(let y=Y0;y<=Y1;y++)yearTicks.push(`<i style="left:${px(y)}%"></i>`);
  const yearLabels=[];
  for(let y=Y0+1;y<=Y1;y+=2)yearLabels.push(`<span style="left:${px(y)}%">’${String(y).slice(2)}</span>`);
  host.innerHTML=`
    <div class="ev-t">Every failure in the case set died inside one two-year window</div>
    <div class="ev-h">Fourteen projects by lifespan. The red bars all end in 2022–23 — the funding climate turned, and structure decided who kept operating.
      <span class="ev-dim">Diem is dashed: it never launched. Tap any row.</span></div>
    <div class="tl" role="group" aria-label="Timeline chart: fourteen projects from ${Y0} to ${Y1}. All seven failures end during 2022 to 2023; the seven survivors continue.">
      <div class="tl-years"><span></span><span class="tl-yax">${yearLabels.join('')}</span><span></span></div>
      ${rows.map(({c,i})=>{
        const dead=c.fate==='dead';
        const end=dead?c.y1:Y1;
        const w=((end-c.y0)/SPAN*100).toFixed(2);
        return `<button class="tl-row" data-ci="${i}"
          aria-label="${esc(c.n)}: ${c.y0} to ${dead?c.y1:'today'}, ${dead?(c.nl?'never launched':'shut down'):'still running'}">
          <span class="tl-name">${esc(c.n)}</span>
          <span class="tl-track">${yearTicks.join('')}
            <i class="tl-bar ${dead?'dead':'live'}${c.nl?' nl':''}" style="left:${px(c.y0)}%;width:${w}%"></i>
            ${dead?`<b class="tl-x" style="left:${px(c.y1)}%">✕</b>`:''}
          </span>
          <span class="tl-yrs">${c.y0}–${dead?String(c.y1).slice(2):'now'}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="ev-note" id="tlNote" aria-live="polite"><span class="ev-dim">Seven of fourteen still running. What separated them is the model below the graveyard.</span></div>`;
  $$('#gyTimeline .tl-row').forEach(r=>r.addEventListener('click',()=>{
    $$('#gyTimeline .tl-row.sel').forEach(x=>x.classList.remove('sel'));
    r.classList.add('sel');
    evNote('#tlNote',evCaseLine(CASES[+r.dataset.ci]));
  }));
}

/* ---- 3. Factor dumbbells: what actually separated them ---- */
function renderFactors(){
  const host=$('#factorChart'); if(!host)return;
  const dead=CASES.filter(c=>c.fate==='dead'),live=CASES.filter(c=>c.fate==='live');
  const mean=(cs,i)=>cs.reduce((t,c)=>t+MORTQ[i].o[c.a[i]].r,0)/cs.length;
  const rows=MORTQ.map((q,i)=>({k:q.k,i,f:mean(dead,i),s:mean(live,i)}))
                  .map(r=>({...r,d:r.f-r.s})).sort((a,b)=>b.d-a.d);
  host.innerHTML=`
    <div class="ev-t">Scope of change discriminated hardest — stack choice barely mattered</div>
    <div class="ev-h">Mean risk per factor (0–3 scale): <span class="fk-dead">failures</span> vs <span class="fk-live">survivors</span>, sorted by the gap. Platform selection is factor nine — structure is the other eight.</div>
    <div class="fx" role="group" aria-label="Dumbbell chart: nine model factors compared between failures and survivors. Scope of change shows the largest gap, stack concentration the smallest.">
      ${rows.map(r=>`<div class="fx-row">
        <span class="fx-k">${esc(r.k)}</span>
        <span class="fx-track">
          <i class="fx-join" style="left:${(r.s/3*100).toFixed(1)}%;width:${((r.f-r.s)/3*100).toFixed(1)}%"></i>
          <b class="fx-dot fx-s" style="left:${(r.s/3*100).toFixed(1)}%" title="survivors ${r.s.toFixed(1)}"></b>
          <b class="fx-dot fx-f" style="left:${(r.f/3*100).toFixed(1)}%" title="failures ${r.f.toFixed(1)}"></b>
        </span>
        <span class="fx-d">+${r.d.toFixed(1)}</span>
      </div>`).join('')}
    </div>
    <div class="ev-note ev-dim">Fourteen hand-coded cases — a pattern, not a probability. Full method in §08.</div>`;
}

/* ---- entrance animation, additive only ----
   Charts render in their final state; only if the reader hasn't asked for
   reduced motion do we rewind them (.ev-pre) and play on first sight.

   A plain scroll-position check, deliberately, rather than
   IntersectionObserver. An observer that exists but never delivers an
   intersecting entry — a suspended or non-compositing renderer — would strand
   all three charts invisible, and it cannot be distinguished from a working
   one by whether it calls back (every implementation reports the initial
   non-intersecting state immediately). Scroll events are the more dependable
   signal, and three getBoundingClientRect calls are nothing. */
function evReveal(){
  const h=window.innerHeight||800;
  $$('.ev-pre').forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.top<h*0.85&&r.bottom>0)el.classList.remove('ev-pre');
  });
}
function renderCharts(){
  renderStrip();renderTimeline();renderFactors();
  try{
    const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce)return;
    $$('.ev').forEach(el=>el.classList.add('ev-pre'));
    evReveal(); // anything already on screen plays at once
    window.addEventListener('scroll',evReveal,{passive:true});
    window.addEventListener('resize',evReveal,{passive:true});
  }catch(e){}
}
