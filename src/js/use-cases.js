/* ============ USE CASES ============ */
function renderUC(){
  $('#ucGrid').innerHTML=UC.map(u=>{
    const chips=PF.map((p,i)=>({p,sc:u.fits[i]})).filter(o=>o.sc>=2).sort((a,b)=>b.sc-a.sc)
      .map(o=>`<span class="fitchip f${o.sc}" style="${PFC(o.p.id)}">${o.p.code} ${DOTS[o.sc]}</span>`).join('');
    const ex=u.examples.map(e=>`<li class="${e[0]}">${e[1]}</li>`).join('');
    return `<div class="uc-card" id="uc-${u.id}" style="${KC(u.kick)}">
      <button class="uc-head" aria-expanded="false" aria-controls="ucb-${u.id}">
        <span><span class="uc-kick">${u.kick}</span><span class="uc-title" style="display:block">${esc(u.title)}</span></span>
        <span class="uc-arrow" aria-hidden="true">+</span>
      </button>
      <div class="uc-body" id="ucb-${u.id}" role="region">
        <h4>Does it need a chain?</h4><p>${u.need}</p>
        <h4>The problem</h4><p>${u.problem}</p>
        <h4>Best fits</h4><div class="fitchips">${chips}</div>
        <h4>Shipped &amp; shut down</h4><ul class="dep">${ex}</ul>
        <h4>Lesson</h4><p>${u.lesson}</p>
        ${u.fieldnote?`<div class="fieldnote">${u.fieldnote}</div>`:''}
      </div></div>`;
  }).join('');
  $$('.uc-head').forEach(h=>h.addEventListener('click',()=>{
    const c=h.parentElement, open=c.classList.toggle('open');
    h.setAttribute('aria-expanded',open);
  }));
}

/* Opens a use-case card and brings it into view. Called from the matrix note,
   where a rating alone rarely answers the question the reader actually has. */
function openUC(id){
  const card=$(`#uc-${id}`); if(!card)return;
  card.classList.add('open');
  const head=card.querySelector('.uc-head');
  if(head)head.setAttribute('aria-expanded','true');
  try{
    const nav=document.querySelector('nav.stick');
    window.scrollTo({
      top:card.getBoundingClientRect().top+window.pageYOffset-((nav&&nav.offsetHeight)||56)-10,
      behavior:(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)?'auto':'smooth',
    });
  }catch(e){}
}
