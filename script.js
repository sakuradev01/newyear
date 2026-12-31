const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
const fields = {
  days: document.querySelector('#days'),
  hours: document.querySelector('#hours'),
  minutes: document.querySelector('#minutes'),
  seconds: document.querySelector('#seconds'),
};
const note = document.querySelector('#countdown-note');
const message = document.querySelector('#celebration-message');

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

const petals = document.querySelector('#petals');
for (let index = 0; index < 22; index += 1) {
  const petal = document.createElement('span');
  petal.className = 'petal';
  petal.style.setProperty('--x', `${Math.random() * 100}%`);
  petal.style.setProperty('--drift', `${Math.round(Math.random() * 150 - 75)}px`);
  petal.style.setProperty('--duration', `${Math.round(Math.random() * 9 + 11)}s`);
  petal.style.setProperty('--delay', `${Math.round(Math.random() * -18)}s`);
  petal.style.setProperty('--opacity', (Math.random() * 0.42 + 0.2).toFixed(2));
  petals.append(petal);
}

const bursts = document.querySelector('#bursts');
const burstColors = ['#f4d49e', '#f2a9bd', '#dcb9ee', '#faf0d8'];
for (let index = 0; index < 28; index += 1) {
  const burst = document.createElement('span');
  burst.className = 'burst';
  burst.style.setProperty('--x', `${Math.random() * 100}%`);
  burst.style.setProperty('--y', `${Math.random() * 74}%`);
  burst.style.setProperty('--duration', `${Math.round(Math.random() * 3 + 3)}s`);
  burst.style.setProperty('--delay', `${Math.round(Math.random() * -6)}s`);
  burst.style.setProperty('--burst', burstColors[Math.floor(Math.random() * burstColors.length)]);
  bursts.append(burst);
}
