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

const canvas = document.querySelector('#fireworks');
const context = canvas.getContext('2d');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fireworks = {
  width: 0,
  height: 0,
  pixelRatio: 1,
  lastFrame: 0,
  nextLaunch: 0,
  rockets: [],
  particles: [],
  colors: ['#ffd6a5', '#ff9fbd', '#e2b7ff', '#fff0c2'],
};

const randomBetween = (min, max) => min + Math.random() * (max - min);

function resizeFireworks() {
  const bounds = canvas.getBoundingClientRect();
  fireworks.width = bounds.width;
  fireworks.height = bounds.height;
  fireworks.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * fireworks.pixelRatio);
  canvas.height = Math.round(bounds.height * fireworks.pixelRatio);
  context.setTransform(fireworks.pixelRatio, 0, 0, fireworks.pixelRatio, 0, 0);
}

function launchRocket() {
  const leftSide = Math.random() < 0.5;
  fireworks.rockets.push({
    x: leftSide ? randomBetween(fireworks.width * 0.08, fireworks.width * 0.3) : randomBetween(fireworks.width * 0.7, fireworks.width * 0.92),
    y: fireworks.height + 18,
    targetY: randomBetween(fireworks.height * 0.12, fireworks.height * 0.5),
    speed: randomBetween(370, 540),
    color: fireworks.colors[Math.floor(Math.random() * fireworks.colors.length)],
  });
}

function explodeRocket(rocket) {
  const count = Math.floor(randomBetween(88, 126));
  for (let index = 0; index < count; index += 1) {
    const angle = randomBetween(0, Math.PI * 2);
    const depth = randomBetween(-1, 1);
    const ring = Math.sqrt(1 - depth * depth);
    const speed = randomBetween(95, 220);
    fireworks.particles.push({
      centerX: rocket.x,
      centerY: rocket.y,
      x: 0,
      y: 0,
      z: 0,
      vx: Math.cos(angle) * ring * speed,
      vy: depth * speed,
      vz: Math.sin(angle) * ring * speed,
      age: 0,
      life: randomBetween(1.15, 1.85),
      size: randomBetween(0.75, 1.8),
      color: rocket.color,
      previous: null,
    });
  }
}

function projectParticle(particle) {
  const perspective = 430;
  const scale = perspective / Math.max(150, perspective + particle.z);
  return {
    x: particle.centerX + particle.x * scale,
    y: particle.centerY + particle.y * scale,
    scale,
  };
}

function drawFireworks(time) {
  const delta = fireworks.lastFrame ? Math.min((time - fireworks.lastFrame) / 1000, 0.04) : 0.016;
  fireworks.lastFrame = time;
  if (time >= fireworks.nextLaunch) {
    launchRocket();
    fireworks.nextLaunch = time + randomBetween(850, 1450);
  }

  context.clearRect(0, 0, fireworks.width, fireworks.height);
  context.save();
  context.globalCompositeOperation = 'lighter';

  for (let index = fireworks.rockets.length - 1; index >= 0; index -= 1) {
    const rocket = fireworks.rockets[index];
    rocket.y -= rocket.speed * delta;
    if (rocket.y <= rocket.targetY) {
      explodeRocket(rocket);
      fireworks.rockets.splice(index, 1);
      continue;
    }
    context.globalAlpha = 0.75;
    context.strokeStyle = rocket.color;
    context.shadowColor = rocket.color;
    context.shadowBlur = 13;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(rocket.x, rocket.y + 18);
    context.lineTo(rocket.x, rocket.y);
    context.stroke();
  }

  for (let index = fireworks.particles.length - 1; index >= 0; index -= 1) {
    const particle = fireworks.particles[index];
    particle.age += delta;
    if (particle.age >= particle.life) {
      fireworks.particles.splice(index, 1);
      continue;
    }

    const drag = Math.pow(0.985, delta * 60);
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.z += particle.vz * delta;
    particle.vx *= drag;
    particle.vy = (particle.vy + 75 * delta) * drag;
    particle.vz *= drag;

    const position = projectParticle(particle);
    const fade = 1 - particle.age / particle.life;
    context.globalAlpha = fade * 0.78;
    context.fillStyle = particle.color;
    context.strokeStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 9 * position.scale;
    if (particle.previous) {
      context.lineWidth = Math.max(0.55, particle.size * position.scale);
      context.beginPath();
      context.moveTo(particle.previous.x, particle.previous.y);
      context.lineTo(position.x, position.y);
      context.stroke();
    }
    context.beginPath();
    context.arc(position.x, position.y, Math.max(0.7, particle.size * position.scale), 0, Math.PI * 2);
    context.fill();
    particle.previous = position;
  }

  context.restore();
  context.globalAlpha = 1;
  context.shadowBlur = 0;
  requestAnimationFrame(drawFireworks);
}

resizeFireworks();
window.addEventListener('resize', resizeFireworks, { passive: true });
if (!prefersReducedMotion) requestAnimationFrame(drawFireworks);
