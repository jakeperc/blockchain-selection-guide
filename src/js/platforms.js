/* ============ PLATFORMS ============ */
function renderPF(){
  $('#pfGrid').innerHTML=PF.map(p=>{
    const kv=Object.entries(p.kv).map(([k,v])=>`<div class="k">${k}</div><div class="v">${v}</div>`).join('');
    /* id so the wizard verdict can link straight to a profile. */
    return `<div class="pf-card" id="pf-${p.id}" style="${PFC(p.id)}"><div class="pf-top">
      <div><div class="pf-code">${p.code}</div><div class="pf-name">${esc(p.name)}</div></div>
      <span class="tag ${p.cat==='perm'?'perm':'pub'}">${p.cat==='perm'?'Permissioned':'Public'}</span></div>
      <div class="pf-body"><div class="pf-kv">${kv}</div>
      <div class="pf-best"><b>Best for.</b> ${p.best}</div>
      <div class="pf-watch"><b>Watch out.</b> ${p.watch}</div>
      <div class="pf-cx"><b>Cost &amp; exit.</b> ${p.cx}</div></div></div>`;
  }).join('');
}
