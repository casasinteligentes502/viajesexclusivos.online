const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
const toast = document.querySelector('#toast');
const form = document.querySelector('#reservation-form');
const ambientAudio = document.querySelector('#ambient-audio');
const musicToggle = document.querySelector('#music-toggle');
const musicState = musicToggle?.querySelector('.music-state');
const heroVideo = document.querySelector('#hero-video');

function setStickyHeader(){ header?.classList.toggle('is-sticky', window.scrollY > 70); }
setStickyHeader();
window.addEventListener('scroll', setStickyHeader, {passive:true});

menuToggle?.addEventListener('click',()=>{
  const open = !mainNav.classList.contains('open');
  mainNav.classList.toggle('open',open); menuToggle.classList.toggle('open',open);
  menuToggle.setAttribute('aria-expanded',String(open)); document.body.classList.toggle('menu-open',open);
});
mainNav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  mainNav.classList.remove('open'); menuToggle.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false'); document.body.classList.remove('menu-open');
}));

document.querySelector('#year').textContent = new Date().getFullYear();

// Asegura que el video de portada (la secuencia que cambia de imágenes) siga reproduciéndose.
if(heroVideo){
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  heroVideo.playsInline = true;
  const keepHeroMoving = ()=>{ if(heroVideo.paused){ heroVideo.play().catch(()=>{}); } };
  keepHeroMoving();
  heroVideo.addEventListener('loadeddata',keepHeroMoving,{once:true});
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) keepHeroMoving(); });
  document.addEventListener('pointerdown',keepHeroMoving,{once:true,capture:true});
}


form?.addEventListener('submit',(event)=>{
  event.preventDefault();
  const data = new FormData(form);
  const isEnglish = document.documentElement.lang === 'en';
  const message = isEnglish ? [
    'Hello Viajes Exclusivos Amatuches, I would like to request a service quote.','',
    `Name: ${data.get('name')}`,
    `Pickup: ${data.get('pickup')}`,
    `Destination / delivery: ${data.get('destination')}`,
    `Date: ${data.get('date')}`,
    `Time: ${data.get('time')}`,
    `Passengers / units: ${data.get('passengers')}`,
    `Service: ${data.get('service')}`,
    `Details: ${data.get('notes') || 'No additional details'}`
  ].join('\n') : [
    'Hola Viajes Exclusivos Amatuches, deseo cotizar un servicio.','',
    `Nombre: ${data.get('name')}`,
    `Salida / recogida: ${data.get('pickup')}`,
    `Destino / entrega: ${data.get('destination')}`,
    `Fecha: ${data.get('date')}`,
    `Hora: ${data.get('time')}`,
    `Pasajeros / unidades: ${data.get('passengers')}`,
    `Servicio: ${data.get('service')}`,
    `Detalles: ${data.get('notes') || 'Sin detalles adicionales'}`
  ].join('\n');
  window.open(`https://wa.me/50238335146?text=${encodeURIComponent(message)}`,'_blank','noopener');
});

document.querySelectorAll('[data-destination]').forEach(button=>{
  button.addEventListener('click',()=>{
    const destination = button.dataset.destination;
    const input = document.querySelector('#destination');
    const service = document.querySelector('#service');
    if(input) input.value = destination;
    if(service) service.value = document.documentElement.lang === 'en' ? 'Tourist trip' : 'Viaje turístico';
    document.querySelector('#reserva')?.scrollIntoView({behavior:'smooth'});
    setTimeout(()=>input?.focus(),550);
  });
});

let toastTimer;
function showToast(message){
  clearTimeout(toastTimer); if(!toast) return; toast.textContent=message; toast.classList.add('show');
  toastTimer=setTimeout(()=>toast.classList.remove('show'),3200);
}
document.querySelectorAll('[data-pending-social]').forEach(link=>{
  link.addEventListener('click',event=>{event.preventDefault();const en=document.documentElement.lang==='en';showToast(en ? `The official ${link.dataset.pendingSocial} link still needs to be added.` : `Falta agregar el enlace oficial de ${link.dataset.pendingSocial}.`);});
});

// Marimba guatemalteca auténtica. Los navegadores suelen bloquear el audio automático con sonido.
// Se intenta iniciar suavemente; si el navegador lo bloquea, se activa con el primer toque/clic o con el botón flotante.
if(ambientAudio){
  ambientAudio.volume = 0.18;
  const syncMusicUI = ()=>{
    const playing = !ambientAudio.paused;
    musicToggle?.classList.toggle('is-playing',playing);
    musicToggle?.setAttribute('aria-pressed',String(playing));
    if(musicState){ const en=document.documentElement.lang==='en'; musicState.textContent = playing ? (en ? 'Playing' : 'Sonando') : (en ? 'Play' : 'Activar'); }
  };
  const tryPlay = ()=>ambientAudio.play().then(syncMusicUI).catch(()=>syncMusicUI());
  tryPlay();
  const startAfterGesture = ()=>{
    if(ambientAudio.paused) tryPlay();
    document.removeEventListener('pointerdown',startAfterGesture,true);
    document.removeEventListener('keydown',startAfterGesture,true);
  };
  document.addEventListener('pointerdown',startAfterGesture,true);
  document.addEventListener('keydown',startAfterGesture,true);
  musicToggle?.addEventListener('click',(event)=>{
    event.stopPropagation();
    if(ambientAudio.paused){ tryPlay(); } else { ambientAudio.pause(); syncMusicUI(); }
  });
  ambientAudio.addEventListener('play',syncMusicUI); ambientAudio.addEventListener('pause',syncMusicUI);
}

// Si una fotografía remota no carga, usar una imagen local del proyecto como respaldo.
document.querySelectorAll('.destination-card img').forEach(img=>{
  img.addEventListener('error',()=>{
    if(!img.dataset.fallback){ img.dataset.fallback='1'; img.src='assets/guatemala-coast.webp'; }
  });
});
