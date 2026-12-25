/* ============ THEME TOGGLE ============ */
const themeBtn=$('#themeToggle');
const metaTheme=document.querySelector('meta[name="theme-color"]');
const THEME_BG={light:'#F7F8FA',dark:'#0C111B'};
/* A stored choice counts as a user choice — it must survive reloads AND stop
   the system-preference listener from overriding it. localStorage throws in
   some sandboxed contexts; everything degrades to session-only behaviour. */
let userSetTheme=false;
try{userSetTheme=['dark','light'].includes(localStorage.getItem('ebsg-theme'));}catch(e){}
function applyTheme(t){
  document.documentElement.setAttribute('data-theme',t);
  if(metaTheme)metaTheme.setAttribute('content',THEME_BG[t]);
  if(themeBtn){
    const label=t==='dark'?'Switch to light mode':'Switch to dark mode';
    themeBtn.setAttribute('aria-label',label);
    themeBtn.setAttribute('title',label);
  }
}
applyTheme(document.documentElement.getAttribute('data-theme')||'light');
try{
  const mq=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)');
  if(mq&&mq.addEventListener)mq.addEventListener('change',e=>{if(!userSetTheme)applyTheme(e.matches?'dark':'light');});
}catch(e){}
if(themeBtn)themeBtn.addEventListener('click',()=>{
  userSetTheme=true;
  const t=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
  applyTheme(t);
  try{localStorage.setItem('ebsg-theme',t);}catch(e){}
});
