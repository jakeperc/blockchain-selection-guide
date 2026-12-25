/* ============ GLOSSARY MARKING ============
   Wraps the first occurrence of each term in each *container* (not each
   section) so a card explains itself however the reader arrives — §03 holds
   twelve use-case bodies, and a per-section rule would define a term inside
   whichever accordion happens to sort first, invisible while it is closed.

   Only static zones are marked. Anything a renderer rewrites later
   (#wizBody, #mxNote, #mortOut) would lose its markup on the next update, so
   those are excluded by construction rather than by cleanup.               */

/* Containers scanned independently. Each gets its own "first occurrence" set. */
const GLOSS_ZONES='.thesis,.sec-sub,.uc-body,.pf-card,.gy-card,.mq,.vk-body,.method-box,.mort-basis .ev-h';

/* Never descend into these: links and buttons (nesting a button is invalid),
   headings (a definition mid-headline reads as a typo), spec values and
   badges (too terse to interrupt), and the matrix (cells are 3 characters). */
const GLOSS_SKIP='a,button,code,h1,h2,h3,h4,.dfn,.pf-kv .v,.uc-kick,.tag,.stamp,.sec-num,#mxTable';

/* Longest first, so "real-world assets" is matched before "assets" could be,
   and multi-word terms are never shadowed by their own components. */
const GLOSS_TERMS=GLOSSARY.flatMap((g,i)=>[g.t,...(g.alt||[])].map(s=>({s,i})))
  .sort((a,b)=>b.s.length-a.s.length);

const glossEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

function markGlossary(){
  document.querySelectorAll(GLOSS_ZONES).forEach(zone=>{
    const used=new Set();
    // Snapshot first: wrapping splits text nodes and would invalidate a live walk.
    const walker=document.createTreeWalker(zone,NodeFilter.SHOW_TEXT,{
      acceptNode(n){
        if(!n.nodeValue||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
        return n.parentElement&&n.parentElement.closest(GLOSS_SKIP)
          ?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes=[];
    for(let n=walker.nextNode();n;n=walker.nextNode())nodes.push(n);

    nodes.forEach(node=>{
      for(const {s,i} of GLOSS_TERMS){
        if(used.has(i))continue;
        const re=new RegExp(`(^|[^\\w-])(${glossEsc(s)})(?![\\w-])`,'i');
        const m=re.exec(node.nodeValue);
        if(!m)continue;
        const at=m.index+m[1].length;
        const after=node.splitText(at);
        after.splitText(s.length);
        const btn=document.createElement('button');
        btn.className='dfn';
        btn.type='button';
        btn.dataset.g=i;
        btn.setAttribute('aria-expanded','false');
        btn.setAttribute('aria-label',`${after.nodeValue} — show definition`);
        btn.textContent=after.nodeValue;
        after.parentNode.replaceChild(btn,after);
        used.add(i);
        return; // one term per text node keeps the split logic simple
      }
    });
  });
}

/* ---- popover: one element, moved to whichever term is open ---- */
let glossOpen=null;
function glossPop(){
  let p=$('#dfnPop');
  if(!p){
    p=document.createElement('div');
    p.id='dfnPop';p.className='dfn-pop';p.hidden=true;
    p.setAttribute('role','dialog');p.setAttribute('aria-label','Definition');
    p.innerHTML='<div class="dfn-t"></div><div class="dfn-d"></div>';
    document.body.appendChild(p);
  }
  return p;
}
function glossClose(){
  if(!glossOpen)return;
  glossOpen.setAttribute('aria-expanded','false');
  glossOpen=null;
  glossPop().hidden=true;
}
function glossShow(btn){
  const g=GLOSSARY[+btn.dataset.g];
  if(!g)return;
  if(glossOpen===btn){glossClose();return;}
  glossClose();
  const p=glossPop();
  p.querySelector('.dfn-t').textContent=g.t;
  p.querySelector('.dfn-d').textContent=g.d;
  p.hidden=false;
  btn.setAttribute('aria-expanded','true');
  glossOpen=btn;

  // Phones get a bottom sheet (class does the work); wider screens anchor to
  // the term and clamp inside the viewport.
  if(window.innerWidth<=640)return;
  const r=btn.getBoundingClientRect();
  const w=Math.min(320,window.innerWidth-24);
  p.style.width=w+'px';
  let left=r.left+r.width/2-w/2;
  left=Math.max(12,Math.min(left,window.innerWidth-w-12));
  const below=window.innerHeight-r.bottom;
  const h=p.offsetHeight||160;
  p.style.left=left+'px';
  if(below<h+16&&r.top>h+16){p.style.top=(r.top+window.pageYOffset-h-10)+'px';}
  else{p.style.top=(r.bottom+window.pageYOffset+10)+'px';}
}

function initGlossary(){
  try{markGlossary();}catch(e){return;} // never let marking break the page
  document.addEventListener('click',e=>{
    const btn=e.target.closest&&e.target.closest('.dfn');
    if(btn){glossShow(btn);return;}
    if(!(e.target.closest&&e.target.closest('#dfnPop')))glossClose();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')glossClose();});
  window.addEventListener('resize',glossClose,{passive:true});
}
