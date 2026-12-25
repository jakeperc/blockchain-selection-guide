/* ============ VENDOR KIT ============
   Accordion cards on the use-case pattern. Closed titles carry the whole
   value for a skimmer — the ten questions read as a list on their own.     */
function renderVK(){
  $('#vkGrid').innerHTML=VK.map((v,i)=>`<div class="vk-card" id="vk-${i+1}">
    <button class="vk-head" aria-expanded="false" aria-controls="vkb-${i+1}">
      <span class="vk-n">${String(i+1).padStart(2,'0')}</span>
      <span class="vk-q">${v.q}</span>
      <span class="uc-arrow" aria-hidden="true">+</span>
    </button>
    <div class="vk-body" id="vkb-${i+1}" role="region" aria-label="${esc(v.q)}">
      <h4>Why it matters</h4><p>${v.why}</p>
      <div class="vk-ans">
        <div class="vk-good"><div class="vk-lbl">A strong answer sounds like</div><p>${v.good}</p></div>
        <div class="vk-bad"><div class="vk-lbl">A weak answer sounds like</div><p>${v.bad}</p></div>
      </div>
    </div></div>`).join('');
  $$('#vkGrid .vk-head').forEach(h=>h.addEventListener('click',()=>{
    const c=h.parentElement, open=c.classList.toggle('open');
    h.setAttribute('aria-expanded',open);
  }));
  $('#vkCopy').addEventListener('click',e=>{
    /* Plain text, numbered — the shape someone pastes into RFP prep. */
    const txt=VK.map((v,i)=>`${i+1}. ${v.q}`).join('\n')
      +'\n\nFrom the Enterprise Blockchain Selection Guide — jakepercy.com';
    shareCopyText(txt,e.target);
  });
}
