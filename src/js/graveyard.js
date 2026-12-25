/* ============ GRAVEYARD ============ */
const GYST={'CHESS Replacement':'Written down','Diem (Libra)':'Never launched'};
function renderGY(){
  $('#gyGrid').innerHTML=GY.map(g=>`<div class="gy-card">
    <span class="stamp">${GYST[g.n]||'Shut down'}</span>
    <div class="gy-name">${esc(g.n)}</div><div class="gy-meta">${g.s}</div><p>${g.p}</p>
    ${g.src?`<a class="gy-src" href="${g.src.url}" target="_blank" rel="noopener">${esc(g.src.label)} ↗</a>`:''}</div>`).join('');
}
