/* ============ WIZARD ============ */
/* Only nudges the page when the card has scrolled up behind the sticky nav.
   If the card is already visible, do nothing — scrolling on every answer
   yanks the reader to the top of the page. */
function wizKeepInView(){
  try{
    const card=$('#wizCard');
    if(!card||!card.getBoundingClientRect||!window.scrollTo)return;
    const nav=document.querySelector('nav.stick');
    const navH=(nav&&nav.offsetHeight)||52;
    const r=card.getBoundingClientRect();
    if(r.top>=navH)return;
    const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:window.pageYOffset+r.top-navH-12,behavior:reduce?'auto':'smooth'});
  }catch(e){}
}
let wizI=0, wizA=[];
/* The answer path that reaches the "use a database" verdict — the page's most
   quotable feature, one tap away for a reader who won't do the walk. */
const WIZ_SAMPLE=[0,1,2,0,0,1,0];
function wizSample(){wizA=WIZ_SAMPLE.slice();wizI=WIZQ.length;wizRender();wizKeepInView();}
function wizRender(){
  $('#wizCard').removeAttribute('data-done');
  $('#wizBar').style.width=(wizI/WIZQ.length*100)+'%';
  if(wizI>=WIZQ.length){wizResult();return;}
  shareSync('w',null); // leaving a verdict invalidates its link
  $('#wizStep').textContent=`Q${wizI+1} / ${WIZQ.length}`;
  const q=WIZQ[wizI];
  let h='';
  if(wizI===0)h+=`<div class="wiz-precheck"><b>Before you start:</b> the old NIST flowchart still holds. If one trusted party can run a database and outsiders never need to verify state — stop here and build the database. <button class="wiz-sample" id="wizSample">Short on time? See a sample verdict →</button></div>`;
  h+=`<div class="wiz-q">${q.q}</div><div class="wiz-hint">${q.hint}</div><div class="wiz-opts">`;
  q.opts.forEach((o,j)=>{h+=`<button class="wiz-opt" data-j="${j}"><span class="ol">${'ABCD'[j]}</span>${o.t}<small>${o.s}</small></button>`;});
  h+='</div>';
  if(wizI>0)h+='<button class="wiz-back" id="wizBack">← Back</button>';
  $('#wizBody').innerHTML=h;
  $$('#wizBody .wiz-opt').forEach(b=>b.addEventListener('click',()=>{wizA[wizI]=+b.dataset.j;wizI++;wizRender();wizKeepInView();}));
  const bk=$('#wizBack'); if(bk)bk.addEventListener('click',()=>{wizI--;wizA.length=wizI;wizRender();});
  const sm=$('#wizSample'); if(sm)sm.addEventListener('click',wizSample);
}
function wizResult(){
  $('#wizStep').textContent='Verdict';
  $('#wizCard').setAttribute('data-done','1'); // print CSS keys off this
  $('#wizBar').style.width='100%';
  const score={},why={},flags=new Set();
  PF.forEach(p=>{score[p.id]=0;why[p.id]=new Set();});
  wizA.forEach((a,i)=>{
    const o=WIZQ[i].opts[a];
    Object.entries(o.pts||{}).forEach(([k,v])=>score[k]+=v);
    Object.entries(o.why||{}).forEach(([k,v])=>why[k].add(v));
    (o.flags||[]).forEach(f=>flags.add(f));
  });
  const ranked=PF.map(p=>({p,s:score[p.id]})).sort((a,b)=>b.s-a.s);
  const top=ranked.slice(0,3), max=Math.max(top[0].s,1);
  const isDB=flags.has('single')&&flags.has('noliq');
  const items=top.map((o,i)=>{
    const rs=[...why[o.p.id]].slice(0,4).map(r=>`<li>${r}</li>`).join('')||`<li>${o.p.best}</li>`;
    /* The name links to the full profile — cost, exit and watch-outs live there. */
    return `<div class="res-item" data-pf="${o.p.id}" style="${PFC(o.p.id)}"><div class="rh"><span class="rn"><a href="#pf-${o.p.id}">${esc(o.p.name)}</a></span>
      <span><span class="tag ${o.p.cat==='perm'?'perm':'pub'}">${o.p.cat==='perm'?'Permissioned':'Public'}</span>
      <span class="rrank"> RANK ${i+1} · ${o.s} PTS</span></span></div>
      <div class="res-barwrap"><i style="width:${Math.round(o.s/max*100)}%"></i></div>
      <ul>${rs}</ul></div>`;
  }).join('');
  let verdict;
  if(isDB){
    verdict=`<span class="stamp big">Verdict: use a database</span>
    <p class="lede">A single writer with no need for public liquidity isn’t using what a blockchain is for — <b>shared state among parties who don’t trust each other</b>. A signed, append-only log in Postgres is cheaper, faster, and easier to hire for.</p>
    <p class="lede"><b>Revisit this verdict when:</b> external writers join the system; counterparties or auditors demand independent verification; or your assets need to live where the liquidity is.</p>
    <p class="lede" style="margin-top:14px"><b>If you build on a chain anyway,</b> your answers point here:</p>`;
  }else{
    verdict=`<span class="stamp big grn">Verdict: ${esc(top[0].p.name)}</span>
    <p class="lede">${top[0].p.best}</p>`;
  }
  $('#wizBody').innerHTML='';
  $('#wizBody').innerHTML=`<div class="res-verdict" style="border:none;padding:0 0 6px">${verdict}</div>
    <div class="res-list" style="padding:10px 0 6px">${items}</div>
    <p class="res-note" style="padding:0 0 8px">Directional, not gospel — a real selection needs requirements analysis, and answers shift with volumes, jurisdictions and vendors. Cross-check the Fit Matrix above.</p>
    ${mortWasComplete?'':`<a class="nextstep" href="#mortality">Step 2 — picking the rails was the easy part. Pressure-test the structure →</a>`}
    <button class="wiz-back" id="wizRestart">↺ Start over</button>
    <button class="copylink" id="wizShare">⧉ Copy link to this verdict</button>`;
  $('#wizRestart').addEventListener('click',()=>{wizI=0;wizA=[];wizRender();});
  $('#wizShare').addEventListener('click',e=>shareCopy('w',wizA.join(''),e.target));
  shareSync('w',wizA.join(''));
}
