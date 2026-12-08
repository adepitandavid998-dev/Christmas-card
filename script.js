const form = document.getElementById('cardForm');
const preview = document.getElementById('preview');
const card = document.getElementById('christmasCard');
const soundToggle = document.getElementById('soundToggle');
let audioContext = null, soundTimer = null, soundOn = false, noteIndex = 0;

// Live countdown to Christmas Day (local device time).
function updateCountdown() {
  const now = new Date();
  const christmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  if (now >= christmas) christmas.setFullYear(christmas.getFullYear() + 1);
  const diff = Math.max(0, christmas - now);
  const values = {
    daysLeft: Math.floor(diff / 86400000),
    hoursLeft: Math.floor((diff % 86400000) / 3600000),
    minutesLeft: Math.floor((diff % 3600000) / 60000),
    secondsLeft: Math.floor((diff % 60000) / 1000)
  };
  Object.entries(values).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value).padStart(2, '0');
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  if (!name) return;
  document.getElementById('cardName').textContent = name;
  const message = document.getElementById('message').value.trim();
  document.getElementById('cardMessage').textContent = message || 'May your home be filled with laughter, your heart with peace, and your days with the magic of Christmas.';
  const theme = new FormData(form).get('theme') || 'evergreen';
  card.className = 'christmas-card ' + theme;
  preview.hidden = false;
  preview.scrollIntoView({behavior:'smooth'});
});

document.getElementById('editBtn').addEventListener('click', () => {
  document.getElementById('create').scrollIntoView({behavior:'smooth'});
});

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
}
function makeCardSvg() {
  const name = escapeXml(document.getElementById('cardName').textContent || 'Friend');
  const message = escapeXml(document.getElementById('cardMessage').textContent || 'Wishing you a joyful Christmas.');
  const theme = [...card.classList].find(x => ['evergreen','berry','midnight'].includes(x)) || 'evergreen';
  const palettes = {
    evergreen: ['#092c22','#1e6846','#e7c779','#fff8e8','#bd4b43'],
    berry: ['#42121d','#8f2939','#f2ce80','#fff5ed','#f1d9a3'],
    midnight: ['#101b36','#344e7d','#f1d18a','#f7f5ff','#d9e7ff']
  };
  const [bg1,bg2,gold,cream,red] = palettes[theme];
  const snow = Array.from({length:48},(_,i)=>{
    const x=(i*83+31)%700, y=(i*137+17)%1000, r=(i%3)+1;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.22+(i%4)*0.12}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 700 875">
  <defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${bg2}"/><stop offset="1" stop-color="${bg1}"/></linearGradient><radialGradient id="halo"><stop stop-color="${gold}" stop-opacity=".28"/><stop offset="1" stop-color="${gold}" stop-opacity="0"/></radialGradient></defs>
  <rect width="700" height="875" rx="22" fill="url(#bg)"/><circle cx="350" cy="310" r="285" fill="url(#halo)"/>
  ${snow}<rect x="24" y="24" width="652" height="827" rx="16" fill="none" stroke="${gold}" stroke-width="3"/><rect x="36" y="36" width="628" height="803" rx="12" fill="none" stroke="${gold}" stroke-opacity=".42"/>
  <text x="350" y="95" text-anchor="middle" fill="${gold}" font-family="Georgia,serif" font-size="18" letter-spacing="7">✦ SEASON'S GREETINGS ✦</text>
  <path d="M350 155 L365 185 L398 190 L374 213 L380 246 L350 230 L320 246 L326 213 L302 190 L335 185Z" fill="${gold}"/>
  <path d="M350 265 L250 430 H450Z" fill="#2d8b58"/><path d="M350 345 L215 545 H485Z" fill="#23734a"/><path d="M350 435 L175 675 H525Z" fill="#185b3c"/><rect x="330" y="665" width="40" height="65" fill="#8c5737"/>
  <g fill="${gold}"><circle cx="350" cy="325" r="9"/><circle cx="300" cy="470" r="8"/><circle cx="405" cy="500" r="9"/><circle cx="260" cy="600" r="8"/><circle cx="445" cy="620" r="8"/></g>
  <g><rect x="115" y="640" width="95" height="78" rx="5" fill="${red}"/><path d="M153 640V718 M115 676H210" stroke="${gold}" stroke-width="12"/><rect x="495" y="665" width="82" height="65" rx="5" fill="${gold}"/><path d="M527 665V730 M495 696H577" stroke="${bg1}" stroke-width="10"/></g>
  <text x="350" y="780" text-anchor="middle" fill="${cream}" font-family="Georgia,serif" font-size="52" font-weight="bold">Merry Christmas!</text>
  <text x="350" y="835" text-anchor="middle" fill="${gold}" font-family="Georgia,serif" font-size="27">Dear ${name}</text>
  <text x="350" y="890" text-anchor="middle" fill="${cream}" font-family="Arial,sans-serif" font-size="18">${message.length>90?message.slice(0,87)+'…':message}</text>
  </svg>`;
}
async function saveCard() {
  const note = document.getElementById('actionNote');
  note.textContent = 'Preparing your Christmas card…';
  try {
    const svg = makeCardSvg();
    const blob = new Blob([svg], {type:'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1400; canvas.height = 1750;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((png) => {
        if (!png) { note.textContent = 'Could not create the image. Please take a screenshot instead.'; return; }
        const downloadUrl = URL.createObjectURL(png);
        const link = document.createElement('a');
        const safeName = (document.getElementById('cardName').textContent || 'Greeting').replace(/[^a-z0-9]/gi,'-');
        link.download = 'Christmas-Card-' + safeName + '.png';
        link.href = downloadUrl;
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
        note.textContent = 'Your Christmas card has been downloaded as a high-quality PNG image.';
      }, 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); note.textContent = 'Could not prepare the card image. Please use the screenshot option.'; };
    img.src = url;
  } catch (error) {
    note.textContent = 'Could not create the image right now. Please use your phone screenshot feature.';
  }
}
document.getElementById('downloadBtn').addEventListener('click', saveCard);
document.getElementById('screenshotBtn').addEventListener('click', () => {
  document.getElementById('actionNote').textContent = 'Use your phone’s power + volume-down buttons while the card is visible, then crop around the card.';
  card.scrollIntoView({behavior:'smooth', block:'center'});
});

// Original upbeat bell melody generated locally with Web Audio (no external music file).
function playTone(freq, start, duration, volume=0.035, type='sine') {
  const osc = audioContext.createOscillator(), gain = audioContext.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain); gain.connect(audioContext.destination);
  osc.start(start); osc.stop(start + duration + 0.02);
}
const tune = [
  [659.25,0],[783.99,1],[987.77,2],[783.99,3],
  [698.46,4],[880,5],[1046.5,6],[880,7],
  [783.99,8],[987.77,9],[1174.66,10],[987.77,11],
  [880,12],[1046.5,13],[1318.51,14],[1046.5,15]
];
function playBeat() {
  if (!soundOn || !audioContext) return;
  const now = audioContext.currentTime;
  const [freq,step] = tune[noteIndex % tune.length];
  playTone(freq, now, 0.34, 0.04);
  if (step % 4 === 0) playTone(freq/2, now, 0.48, 0.018);
  if (step % 2 === 1) playTone(freq*2, now+0.055, 0.19, 0.012);
  noteIndex++;
}
soundToggle.addEventListener('click', async () => {
  if (!soundOn) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { soundToggle.querySelector('span').textContent = 'Sound unavailable'; return; }
    audioContext = audioContext || new AudioCtx();
    if (audioContext.state === 'suspended') await audioContext.resume();
    soundOn = true; noteIndex = 0; playBeat();
    soundTimer = setInterval(playBeat, 230);
    soundToggle.setAttribute('aria-pressed','true');
    soundToggle.querySelector('span').textContent = 'Sound on';
  } else {
    soundOn = false; clearInterval(soundTimer);
    soundToggle.setAttribute('aria-pressed','false');
    soundToggle.querySelector('span').textContent = 'Sound off';
  }
});
