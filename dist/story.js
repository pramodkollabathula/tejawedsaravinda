'use strict';

const languageSwitch = document.querySelector('.language-switch');
const alternatePage = languageSwitch.getAttribute('href');
const messages = document.documentElement.lang === 'te' ? {
  openMenu: 'అధ్యాయాల జాబితాను తెరవండి',
  closeMenu: 'అధ్యాయాల జాబితాను మూసివేయండి',
  play: 'వెడ్డింగ్ బెల్స్ (కల్యాణం) పాటను వినండి',
  mute: 'వెడ్డింగ్ బెల్స్ (కల్యాణం) పాటను ఆపండి',
  soundOn: 'సంగీతం ఆన్',
  soundOff: 'సంగీతం ఆఫ్',
  audioError: 'ఈ పరికరంలో సంగీతాన్ని వినిపించలేకపోయాం.',
  blessing: 'మీ దాంపత్యం ప్రేమతో, నవ్వులతో, అందరి దీవెనలతో కలకాలం వర్ధిల్లాలి!',
  shareTitle: 'అరవింద & తేజ · వివాహ ఆహ్వానం',
  shareText: '2026 డిసెంబర్ 13న కోదాడలో జరిగే మా పెళ్లికి విచ్చేయండి.',
  copied: 'ఆహ్వాన పత్రిక లింకు కాపీ అయింది.',
  copyManually: 'కింద ఉన్న లింకును ఎంచుకుని కాపీ చేయండి.'
} : {
  openMenu: 'Open chapters',
  closeMenu: 'Close chapters',
  play: 'Play Wedding Bells (Kalyanam)',
  mute: 'Pause Wedding Bells (Kalyanam)',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  audioError: 'Music could not play on this device.',
  blessing: 'May their forever be filled with love, laughter, and countless blessings.',
  shareTitle: 'Aravinda & Teja | Wedding Invitation',
  shareText: 'Join us in Kodad on 13 December 2026.',
  copied: 'Invitation link copied.',
  copyManually: 'Select and copy the link below.'
};

const chapters = [...document.querySelectorAll('main > .chapter')];
const menuButton = document.querySelector('.mobile-menu');
const menu = document.querySelector('#chapter-menu');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// A shared chapter link goes straight to its destination.
const envelope = document.querySelector('#wedding-envelope');
if (typeof envelope.showModal === 'function' && !document.getElementById(location.hash.slice(1))) {
  const enterStory = () => {
    if (!envelope.open) return;
    envelope.close();
    const chapter = document.getElementById('coast');
    chapter.scrollIntoView({behavior: 'instant', block: 'start'});
    document.getElementById('coast-title').focus({preventScroll: true});
  };
  envelope.querySelector('.envelope-open').addEventListener('click', () => {
    if (envelope.classList.contains('is-opening')) return;
    if (reduceMotion.matches) return enterStory();
    envelope.classList.add('is-opening');
    window.setTimeout(enterStory, 1500);
  });
  envelope.addEventListener('cancel', event => {
    event.preventDefault();
    enterStory();
  });
  envelope.showModal();
}

// Keep the full-resolution poster visible until the browser is playing the scene.
if ('IntersectionObserver' in window) {
  const visibleVideos = new Set();
  function updateStoryVideo(video) {
    if (reduceMotion.matches || document.hidden || !visibleVideos.has(video)) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => video.classList.remove('is-playing'));
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting) visibleVideos.add(video);
      else visibleVideos.delete(video);
      updateStoryVideo(video);
    }
  });
  for (const video of document.querySelectorAll('.story-motion')) {
    video.addEventListener('playing', () => video.classList.add('is-playing'));
    video.addEventListener('error', () => video.classList.remove('is-playing'));
    video.muted = true;
    observer.observe(video);
  }
  const refreshStories = () => visibleVideos.forEach(updateStoryVideo);
  reduceMotion.addEventListener('change', refreshStories);
  document.addEventListener('visibilitychange', refreshStories);
}
const eventsPanel = document.querySelector('#events');
const header = document.querySelector('header');
const soundButton = document.querySelector('#sound');
const music = document.querySelector('#instrumental');

function showMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? messages.closeMenu : messages.openMenu);
  menuButton.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
}
menuButton.addEventListener('click', () => showMenu(menu.hidden));
document.addEventListener('click', event => {
  if (!menu.hidden && (!header.contains(event.target) || event.target.closest('a'))) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    showMenu(false);
    menuButton.focus();
  }
});
window.matchMedia('(min-width:761px)').addEventListener('change', event => {
  if (event.matches) showMenu(false);
});

// An explicit chapter link keeps its destination during smooth scrolling and focus changes.
let linkedSection = document.getElementById(location.hash.slice(1))?.id || '';
window.addEventListener('hashchange', () => {
  linkedSection = document.getElementById(location.hash.slice(1))?.id || '';
  queueRead();
});
function followReadingPosition() {
  linkedSection = '';
  queueRead();
}
window.addEventListener('wheel', followReadingPosition, {passive: true});
window.addEventListener('touchmove', followReadingPosition, {passive: true});
document.addEventListener('keydown', event => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
    followReadingPosition();
  }
});
document.addEventListener('pointerdown', event => {
  if (event.clientX >= document.documentElement.clientWidth) followReadingPosition();
});

let previousState = '';
let pendingScroll = false;
function updateChapter() {
  pendingScroll = false;
  const readingLine = header.offsetHeight + Math.min(210, window.innerHeight * .3);
  const active = chapters.reduce((current, section) =>
    section.getBoundingClientRect().top <= readingLine ? section : current, chapters[0]);
  const area = active.id === 'forever' ? 'forever' :
    (active.id === 'invitation' ? (eventsPanel.getBoundingClientRect().top <= readingLine ? 'events' : 'invitation') : 'story');
  // Link directly to the corresponding chapter or event in the other language.
  let destination = active.id;
  if (area === 'events') {
    destination = 'events';
    for (const item of eventsPanel.querySelectorAll('.timeline > li[id]')) {
      if (item.getBoundingClientRect().top > readingLine) break;
      destination = item.id;
    }
  }
  const nextLink = alternatePage + '#' + (linkedSection || destination);
  if (languageSwitch.getAttribute('href') !== nextLink) languageSwitch.setAttribute('href', nextLink);
  if (previousState !== active.id + area) {
    document.querySelectorAll('[data-ch]').forEach(link => {
      if (link.dataset.ch === active.id) link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-area]').forEach(link => link.classList.toggle('current',link.dataset.area === area));
    previousState = active.id + area;
    active.classList.add('entered');
  }
}
function queueRead() {
  if (!pendingScroll) {
    pendingScroll = true;
    requestAnimationFrame(updateChapter);
  }
}
window.addEventListener('scroll',queueRead,{passive:true});
window.addEventListener('resize',queueRead);
window.addEventListener('pageshow',queueRead);
updateChapter();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting) {
        target.classList.add('visible');
        observer.unobserve(target);
      }
    }
  }, {threshold: .16});
  document.querySelectorAll('.event').forEach(event => observer.observe(event));
}

function musicState() {
  const playing = !music.paused;
  const label = playing ? messages.mute : messages.play;
  soundButton.setAttribute('aria-pressed',String(playing));
  soundButton.setAttribute('aria-label',label);
  soundButton.title=label;
  soundButton.querySelector('span').textContent = playing ? messages.soundOn : messages.soundOff;
}
music.volume = .42;
music.addEventListener('play',musicState);
music.addEventListener('pause',musicState);
soundButton.addEventListener('click',async () => {
  if (!music.paused) { music.pause(); return; }
  try {
    await music.play();
    document.querySelector('#audio-status').textContent = '';
  } catch {
    document.querySelector('#audio-status').textContent = messages.audioError;
    musicState();
  }
});

const targetMoment = Date.parse('2026-12-13T08:11:00+05:30');
const clock = document.querySelector('#clock');
const begun = document.querySelector('#begun');
let clockTimer;
function updateClock() {
  clearTimeout(clockTimer);
  const now = Date.now();
  const seconds = Math.max(0,Math.ceil((targetMoment - now) / 1000));
  clock.hidden = seconds === 0;
  begun.hidden = seconds > 0;
  if (!seconds) return;
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  clock.querySelectorAll('[data-time]').forEach((digit,index) => {
    const value = String(values[index]).padStart(2,'0');
    if (digit.textContent !== value) {
      digit.textContent = value;
      if (!reduceMotion.matches && digit.animate && clock.getBoundingClientRect().top < innerHeight) {
        digit.animate([{opacity:.55},{opacity:1}],{duration:240});
      }
    }
  });
  if (!document.hidden) clockTimer = setTimeout(updateClock,1005 - now % 1000);
}
updateClock();
document.addEventListener('visibilitychange',updateClock);

const canvas = document.querySelector('#petals');
const portrait = document.querySelector('.couple-portrait');
const blessing = document.querySelector('#blessing-note');
let animationId = 0;
let glowTimer;
function stopPetals() {
  cancelAnimationFrame(animationId);
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.clearRect(0,0,canvas.width,canvas.height);
}
function shower() {
  stopPetals();
  clearTimeout(glowTimer);
  blessing.textContent = messages.blessing;
  portrait.classList.add('blessed');
  glowTimer = setTimeout(() => portrait.classList.remove('blessed'),4900);
  if (reduceMotion.matches) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {width,height} = canvas.getBoundingClientRect();
  const scale = Math.min(2,window.devicePixelRatio || 1);
  canvas.width = Math.round(width*scale);
  canvas.height = Math.round(height*scale);
  ctx.scale(scale,scale);
  const tones=['#f2cb67','#e7b552','#fff9e6','#fffdf5','#f2bf9e'];
  const particles = Array.from({length:width < 430 ? 64 : 102}, () => {
    const kind = Math.floor(Math.random()*tones.length);
    return {x:Math.random()*width,delay:Math.random()*1.65,phase:Math.random()*6.28,
      speed:height*(.16 + Math.random()*.12),kind,spin:Math.random()*2-1,size:1.4+Math.random()*1.5};
  });
  const start = performance.now();
  function draw(now) {
    const t=(now-start)/1000;
    ctx.clearRect(0,0,width,height);
    for (const p of particles) {
      const age=t-p.delay;
      if (age<0) continue;
      const y=-12+p.speed*age+8*age*age;
      if (y>height+15) continue;
      ctx.save();
      ctx.translate(p.x+Math.sin(age*1.8+p.phase)*(p.kind<2?7:17),y);
      ctx.rotate(p.phase+age*p.spin);
      ctx.globalAlpha=Math.min(1,age*4,Math.max(0,(height-y)/35));
      ctx.fillStyle=tones[p.kind];
      ctx.beginPath();
      ctx.ellipse(0,0,p.size*(p.kind<2?.52:1.5),p.size*(p.kind<2?1.55:2.2),0,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    if (t<8.2) animationId=requestAnimationFrame(draw);
    else stopPetals();
  }
  animationId=requestAnimationFrame(draw);
}
document.querySelector('#bless').addEventListener('click',shower);
reduceMotion.addEventListener('change',event => { if(event.matches) stopPetals(); });
document.addEventListener('visibilitychange',() => { if(document.hidden) stopPetals(); });

const shareButton=document.querySelector('#share');
shareButton.addEventListener('click',async () => {
  const url = new URL(location.href);
  url.search=''; url.hash='';
  const message=document.querySelector('#share-status');
  const manual=document.querySelector('#manual-share');
  message.textContent=''; manual.hidden=true;
  if (navigator.share) {
    try {
      await navigator.share({title:messages.shareTitle,text:messages.shareText,url:url.href});
      return;
    } catch(error) { if (error.name==='AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url.href);
    message.textContent=messages.copied;
  } catch {
    manual.hidden=false;
    const field=document.querySelector('#share-url');
    field.value=url.href;
    field.focus();
    field.select();
    try {
      if (document.execCommand('copy')) {
        manual.hidden=true;
        message.textContent=messages.copied;
        shareButton.focus();
        return;
      }
    } catch {}
    message.textContent=messages.copyManually;
  }
});
