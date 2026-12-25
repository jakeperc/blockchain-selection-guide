/* ============ HELPERS ============ */
const $=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>[...c.querySelectorAll(s)];
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const DOTS=['○','●','●●','●●●'];
const FITWORD=['Poor fit','Weak','Viable','Strong'];
const GENERIC=[
 'Architecturally mismatched — the platform optimizes for different properties than this problem needs.',
 'Technically possible, but there is little production evidence and better-shaped options exist.',
 'Workable with caveats — evaluate against the strong-fit platforms before committing.',
 'A proven, evidence-backed match for this problem class.'];
