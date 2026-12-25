/* ============ SHAREABLE STATES ============
   Three URL params make interesting states sendable:
     ?cell=rwa:solana   a Fit Matrix cell, with its reasoning open
     ?m=302103021       nine mortality answers (option indices), full diagnosis
     ?w=0120010         seven wizard answers, replayed to the verdict
   Invalid values are ignored silently — the page must never break on a
   malformed link. Copy buttons compose URLs on demand; the address bar is
   only rewritten at completion moments (verdict / all nine answered), and the
   hash is always preserved. */

function shareHref(key,val){
  const base=location.origin!=='null'?location.origin+location.pathname:location.pathname;
  return base+(val?`?${key}=${val}`:'')+location.hash;
}

/* Rewrite the address bar so a plain copy of it also captures the state.
   No-ops when nothing changed; never throws (file:// quirks, sandboxes). */
let shareCur='';
function shareSync(key,val){
  const next=val?`${key}=${val}`:'';
  if(next===shareCur)return;
  shareCur=next;
  try{history.replaceState(null,'',shareHref(key,val));}catch(e){}
}

/* Copy arbitrary text with the button's own confirmation state. Used for
   share URLs and for the vendor kit's plain-text export. */
function shareCopyText(text,btn){
  const done=()=>{
    if(!btn)return;
    const t=btn.textContent;
    btn.textContent='Copied ✓';btn.classList.add('ok');
    setTimeout(()=>{btn.textContent=t;btn.classList.remove('ok');},1600);
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,()=>shareCopyFallback(text,done));
  }else shareCopyFallback(text,done);
}
function shareCopy(key,val,btn){shareCopyText(shareHref(key,val),btn);}
function shareCopyFallback(url,done){
  try{
    const ta=document.createElement('textarea');
    ta.value=url;ta.style.cssText='position:fixed;opacity:0';
    document.body.appendChild(ta);ta.select();
    document.execCommand('copy');ta.remove();done();
  }catch(e){}
}

/* Jump without fighting the CSS smooth-scroll (a long animated scroll on page
   load reads as broken). */
function shareJump(sel){
  try{
    const el=document.querySelector(sel); if(!el)return;
    const nav=document.querySelector('nav.stick');
    window.scrollTo({top:el.getBoundingClientRect().top+window.pageYOffset-((nav&&nav.offsetHeight)||56)-12,behavior:'instant'});
  }catch(e){}
}

/* Runs last in init, after every renderer, so restored state lands on a fully
   built page. */
function shareInit(){
  const mortShare=$('#mortShare');
  if(mortShare)mortShare.addEventListener('click',()=>shareCopy('m',mortShare.dataset.v,mortShare));

  let q;
  try{q=new URLSearchParams(location.search);}catch(e){return;}

  const cell=q.get('cell');
  if(cell&&/^[a-z0-9-]+:[a-z0-9-]+$/.test(cell)){
    const [uc,pf]=cell.split(':');
    const btn=document.querySelector(`#mxTable button[data-uc="${uc}"][data-pf="${pf}"]`);
    if(btn){btn.click();shareJump('#matrix');}
  }

  const m=q.get('m');
  if(m&&new RegExp(`^\\d{${MORTQ.length}}$`).test(m)){
    const a=[...m].map(Number);
    if(a.every((oi,i)=>oi<MORTQ[i].o.length)){
      if(typeof mortSetAnswers==='function'){mortSetAnswers(a);shareJump('#mortality');}
    }
  }

  const w=q.get('w');
  if(w&&new RegExp(`^\\d{${WIZQ.length}}$`).test(w)){
    const a=[...w].map(Number);
    if(a.every((oi,i)=>oi<WIZQ[i].opts.length)){
      wizA=a.slice();wizI=WIZQ.length;wizRender();shareJump('#wizard');
    }
  }
}
