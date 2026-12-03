const CONFIG = {
 Background: { interval: 400, transition: 100, shuffle: true, brightness: 0.65, saturation: 0.85, parallaxStrength: 15 },
 Music: { volume: 1.0, autoplay: true, loop: true },
 Effects: { rippleEnabled: true, parallaxEnabled: true, glitchEnabled: true, scanlinesEnabled: true, cornerFrameEnabled: true, liquidWaveEnabled: true }
};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function initializeHUD() {
 for (const [key, name] of [['scanlinesEnabled','scanlines'],['cornerFrameEnabled','corners'],['liquidWaveEnabled','liquid'],['glitchEnabled','glitch']]) document.body.classList.toggle(name, CONFIG.Effects[key]);
}
async function initializeBackground() {
 const c = CONFIG.Background;
 const photos = typeof PHOTO_LIST !== 'undefined' ? [...PHOTO_LIST] : [];
 if(c.shuffle) for(let i=photos.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[photos[i],photos[j]]=[photos[j],photos[i]];}
 const layers = [0,1].map(()=>{const el=document.createElement('div');el.className='cinematic-background';el.style.transitionDuration=`${Math.max(0,Math.min(c.transition,c.interval))}ms`;el.style.filter=`brightness(${c.brightness}) saturate(${c.saturation})`;document.querySelector('.background').append(el);return el;});
 let cursor=0,active=0,timer, busy=false;
 // A bounded look-ahead cache prevents decoding every full-size photo at once.
 const cache=new Map();
 function load(src){if(!cache.has(src)) cache.set(src,(async()=>{const img=new Image();img.src=src;try{await img.decode();return img;}catch(e){console.warn('[BACKGROUND] Skipped',src,e);return null;}})());return cache.get(src);}
 async function advance(){if(busy||document.hidden||!photos.length)return;busy=true;try{for(let tries=0;tries<photos.length;tries++){const src=photos[cursor++%photos.length];const img=await load(src);cache.delete(src);if(!img)continue;const next=1-active;layers[next].style.backgroundImage=`url(${JSON.stringify(src)})`;layers[next].classList.add('active');layers[active].classList.remove('active');active=next;for(let n=0;n<2;n++)load(photos[(cursor+n)%photos.length]);break;}}finally{busy=false;}}
 function schedule(){clearInterval(timer);if(!document.hidden&&!reducedMotion.matches)timer=setInterval(advance,Math.max(100,c.interval));}
 await advance();schedule();document.addEventListener('visibilitychange',schedule);reducedMotion.addEventListener('change',schedule);
}
function initializeMusic(){const audio=document.getElementById('bgMusic'),hud=document.querySelector('.audio-status'),status=document.getElementById('musicStatus');
 const set=(text,playing=false,error=false)=>{status.textContent=text;hud.classList.toggle('online',playing);hud.classList.toggle('error',error);};
 audio.volume=Math.max(0,Math.min(1,CONFIG.Music.volume));audio.loop=CONFIG.Music.loop;audio.autoplay=CONFIG.Music.autoplay;
 audio.addEventListener('playing',()=>set('NOW PLAYING // DAYGLOW',true));audio.addEventListener('pause',()=>set('AUDIO // OFFLINE',false,true));audio.addEventListener('waiting',()=>set('AUDIO // BUFFERING'));audio.addEventListener('stalled',()=>set('AUDIO // BUFFERING'));audio.addEventListener('ended',()=>set('AUDIO // OFFLINE',false,true));audio.addEventListener('error',()=>{set('AUDIO // FILE ERROR',false,true);console.error('[AUDIO]',audio.error);});
 if(CONFIG.Music.autoplay)audio.play().catch(error=>{set(error.name==='NotAllowedError'?'AUDIO // AUTOPLAY BLOCKED':'AUDIO // FILE ERROR',false,true);console.warn('[AUDIO]',error.name,error.message);});else{audio.pause();set('AUDIO // OFFLINE');}
 // Decorative CSS activity bars, not an audio frequency spectrum.
}
function initializeParallax(){let pending=false,x=0,y=0;document.addEventListener('pointermove',e=>{if(reducedMotion.matches||e.pointerType==='touch')return;x=(e.clientX/innerWidth-.5)*CONFIG.Background.parallaxStrength;y=(e.clientY/innerHeight-.5)*CONFIG.Background.parallaxStrength;if(!pending){pending=true;requestAnimationFrame(()=>{document.documentElement.style.setProperty('--mouse-x',`${x}px`);document.documentElement.style.setProperty('--mouse-y',`${y}px`);pending=false;});}},{passive:true});}
function initializeRipple(){document.addEventListener('pointerdown',e=>{if(reducedMotion.matches)return;const r=document.createElement('span');r.className='ripple';r.style.left=`${e.clientX}px`;r.style.top=`${e.clientY}px`;document.body.append(r);r.addEventListener('animationend',()=>r.remove(),{once:true});setTimeout(()=>r.remove(),900);},{passive:true});}
function initializeEffects(){if(CONFIG.Effects.parallaxEnabled)initializeParallax();if(CONFIG.Effects.rippleEnabled)initializeRipple();}
initializeHUD();initializeBackground();initializeMusic();initializeEffects();
