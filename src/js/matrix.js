/* ============ MATRIX ============ */
let mxFilter='all';

/* Clears the right-edge fade once the table is scrolled to its end (or never
   overflowed — the permissioned filter fits a phone outright). */
function mxEdge(){
  const s=$('#mxScroll');
  if(!s||!s.parentElement)return;
  const max=s.scrollWidth-s.clientWidth;
  s.parentElement.dataset.scroll=
    (max<=1||s.scrollLeft>=max-1)?'end':(s.scrollLeft<=1?'start':'mid');
}
function renderMatrix(){
  const cols=PF.map((p,i)=>({p,i})).filter(o=>mxFilter==='all'||o.p.cat===mxFilter);
  let h='<thead><tr><th class="uc"><span class="ucl">Problem class</span></th>';
  cols.forEach(o=>{h+=`<th data-pf="${o.p.id}" title="${esc(o.p.name)}" style="${PFC(o.p.id)}">${o.p.code}</th>`;});
  h+='</tr></thead><tbody>';
  UC.forEach(u=>{
    h+=`<tr><td class="uc"><span class="ucl">${esc(u.title)}</span></td>`;
    cols.forEach(o=>{
      const sc=u.fits[o.i];
      /* No PFC here on purpose: the cells run one accent heat ramp so ratings
         compare across the row. Platform hue stays on the header (13-color-system.css). */
      h+=`<td class="cell"><button class="dot${sc} s${sc}" data-uc="${u.id}" data-pf="${o.p.id}" aria-label="${esc(u.title)} on ${esc(o.p.name)}: ${FITWORD[sc]}">${DOTS[sc]}</button></td>`;
    });
    h+='</tr>';
  });
  $('#mxTable').innerHTML=h+'</tbody>';
  mxEdge();
  $$('#mxTable .cell button').forEach(b=>b.addEventListener('click',()=>{
    $$('#mxTable .sel,#mxTable .rowsel,#mxTable .colsel')
      .forEach(x=>x.classList.remove('sel','rowsel','colsel'));
    b.classList.add('sel');
    /* Crosshair: the cell's row, and every cell plus the header in its column.
       Buttons and the thead th both carry data-pf, so one query covers both. */
    b.closest('tr').classList.add('rowsel');
    $$(`#mxTable [data-pf="${b.dataset.pf}"]`).forEach(x=>x.classList.add('colsel'));
    const u=UC.find(x=>x.id===b.dataset.uc), p=PF[PFIDX[b.dataset.pf]], sc=u.fits[PFIDX[p.id]];
    const note=(u.cellNotes&&u.cellNotes[p.id])||GENERIC[sc];
    $('#mxNote').setAttribute('style',PFC(p.id));
    $('#mxNote').innerHTML=`<div class="who">${esc(u.title)} × ${esc(p.name)} — ${FITWORD[sc]}</div><div>${note}</div>
      <button class="copylink" data-v="${u.id}:${p.id}">⧉ Copy link to this cell</button>
      <button class="copylink mx-full" data-uc="${u.id}">Read the full entry ↓</button>`;
    $('#mxNote .copylink').addEventListener('click',e=>shareCopy('cell',e.target.dataset.v,e.target));
    $('#mxNote .mx-full').addEventListener('click',e=>openUC(e.target.dataset.uc));
  }));
}
/* The scroller outlives every re-render, so these bind once. */
if($('#mxScroll')){
  $('#mxScroll').addEventListener('scroll',mxEdge,{passive:true});
  window.addEventListener('resize',mxEdge,{passive:true});
}
$$('#mxFilters .mx-filter').forEach(f=>f.addEventListener('click',()=>{
  $$('#mxFilters .mx-filter').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});
  f.classList.add('on'); f.setAttribute('aria-pressed','true');
  mxFilter=f.dataset.f; renderMatrix();
  $('#mxNote').innerHTML='<span style="color:var(--ink3)">Select any cell to see why a rating is what it is.</span>';
}));
