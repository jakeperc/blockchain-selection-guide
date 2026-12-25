/* ============ INIT ============ */
renderMatrix();renderUC();renderPF();renderGY();renderVK();renderCharts();wizRender();renderMort();shareInit();
/* Glossary marks static text, so it must run after every renderer. */
initGlossary();
document.getElementById('demoCta').addEventListener('click',demoRun);
