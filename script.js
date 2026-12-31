const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
const fields = {
  days: document.querySelector('#days'),
  hours: document.querySelector('#hours'),
  minutes: document.querySelector('#minutes'),
  seconds: document.querySelector('#seconds'),
};
const note = document.querySelector('#countdown-note');
const message = document.querySelector('#celebration-message');
const audio = document.querySelector('#newyear-audio');
const musicControl = document.querySelector('#music-control');
const musicLabel = document.querySelector('#music-label');

function updateMusicControl() {
  const playing = !audio.paused;
  musicControl.setAttribute('aria-pressed', String(playing));
  musicControl.setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
  musicLabel.textContent = playing ? 'Musik aktif' : 'Putar musik';
}

function removeMusicGestureListeners() {
  document.removeEventListener('pointerdown', startMusicFromGesture, true);
  document.removeEventListener('keydown', startMusicFromGesture, true);
}

function startMusicFromGesture(event) {
  if (musicControl.contains(event.target)) return;
  removeMusicGestureListeners();
  if (audio.paused) audio.play().then(updateMusicControl).catch(updateMusicControl);
}

audio.volume = 0.42;
audio.addEventListener('play', () => {
  removeMusicGestureListeners();
  updateMusicControl();
});
audio.addEventListener('pause', updateMusicControl);
document.addEventListener('pointerdown', startMusicFromGesture, true);
document.addEventListener('keydown', startMusicFromGesture, true);
musicControl.addEventListener('click', async () => {
  if (audio.paused) {
    try {
      await audio.play();
    } catch {
      updateMusicControl();
    }
  } else {
    audio.pause();
  }
  updateMusicControl();
});
audio.play().then(updateMusicControl).catch(updateMusicControl);

function updateCountdown() {
  const remaining = Math.max(0, target - Date.now());
  const values = {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining / 3_600_000) % 24),
    minutes: Math.floor((remaining / 60_000) % 60),
    seconds: Math.floor((remaining / 1_000) % 60),
  };

  Object.entries(values).forEach(([key, value]) => {
    fields[key].textContent = String(value).padStart(2, '0');
  });

  if (remaining === 0) {
    note.hidden = true;
    message.hidden = false;
  }
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const fireworksHost = document.querySelector('#fireworks');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (window.Fireworks?.default && !reduceMotion) {
  const fireworks = new window.Fireworks.default(fireworksHost, {
    autoresize: true,
    opacity: 0.42,
    particles: 28,
    explosion: 4,
    intensity: 14,
    traceLength: 3,
    traceSpeed: 7,
    delay: { min: 70, max: 125 },
    rocketsPoint: { min: 12, max: 88 },
    brightness: { min: 45, max: 75 },
    mouse: { click: false, move: false },
  });
  fireworks.start();
}
