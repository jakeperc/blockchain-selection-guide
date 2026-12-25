/* ============ NAV ACTIVE STATE ============ */
const navLinks=$$('nav.stick a');
if('IntersectionObserver' in window){
  const obs=new IntersectionObserver(es=>{
    es.forEach(e=>{if(e.isIntersecting){
      navLinks.forEach(a=>{
        const on=a.getAttribute('href')==='#'+e.target.id;
        a.classList.toggle('on',on);
        // Screen readers get the same "you are here" the highlight gives.
        if(on)a.setAttribute('aria-current','true');
        else a.removeAttribute('aria-current');
      });
    }});
  },{rootMargin:'-30% 0px -60% 0px'});
  $$('main section').forEach(s=>obs.observe(s));
}
