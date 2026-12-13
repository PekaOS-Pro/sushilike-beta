'use strict';
(() => {
  const button = document.getElementById('installApp');
  const help = document.getElementById('installHelp');
  let deferred = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function updateConnection() { document.getElementById('offlineNotice').hidden = navigator.onLine; }
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  updateConnection();
  if (standalone()) button.hidden = true;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred=e; button.hidden=false; });
  window.addEventListener('appinstalled', () => { deferred=null; button.hidden=true; help.hidden=true; });
  button.addEventListener('click', async () => {
    if (deferred) {
      const prompt = deferred; deferred=null;
      try { await prompt.prompt(); const choice=await prompt.userChoice; if(choice.outcome==='accepted'){button.hidden=true;help.hidden=true;return;} } catch (_) {}
    }
    help.textContent = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
      ? 'En Safari, toca Compartir y luego “Agregar a inicio”. Abre Sushi Like desde su icono.'
      : 'Abre el menú de tu navegador y elige “Instalar aplicación” o “Agregar a pantalla de inicio”, si está disponible.';
    help.hidden=false;help.scrollIntoView({block:'nearest'});
  });
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'}).catch(error=>console.warn('Modo sin conexión no disponible:',error)));
  }
})();
