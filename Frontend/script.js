const API_URL = 'https://mental-health-project-1-r7ai.onrender.com/predict';
const $ = id => document.getElementById(id);
const form = $('form');
const numeric = ['Avg_Daily_Usage_Hours','Daily_Unlocks','Study_Hours','Physical_Activity_Hours','Sleep_Hours_Per_Night'];
// Medians from the training data
const medians = [
  ['Avg_Daily_Usage_Hours','Screen time',5.0,' h'],
  ['Daily_Unlocks','Phone unlocks',171,''],
  ['Study_Hours','Study',2.8,' h'],
  ['Physical_Activity_Hours','Activity',1.7,' h'],
  ['Sleep_Hours_Per_Night','Sleep',6.6,' h']
];

function payload() {
  const data = Object.fromEntries(new FormData(form));
  numeric.forEach(k => data[k] = Number(data[k]));
  // Match the training data's title case ("USA" -> "Usa")
  data.Country = data.Country.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  return data;
}

let frame;
function setGauge(value) {
  const part = Math.max(0, Math.min(value / 10, 1));
  $('arc').style.opacity = part ? 1 : 0;
  $('arc').style.strokeDashoffset = 100 - part * 100;
  $('needle').setAttribute('transform', `rotate(${part * 180} 100 100)`);
}

// Sweep the needle and count up to the score
function animateGauge(score) {
  cancelAnimationFrame(frame);
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1600;
  const start = performance.now();
  function step(now) {
    const t = Math.max(0, Math.min((now - start) / duration, 1));
    const value = score * (1 - Math.pow(1 - t, 3));
    setGauge(value);
    $('score').textContent = value.toFixed(2);
    if (t < 1) frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
}

function show(score, data) {
  // Bands follow the training data's quartiles (5.1 and 7.1)
  const text = score < 5.1 ? 'Lower than most students'
    : score <= 7.1 ? 'In the middle range'
    : 'Higher than most students';
  animateGauge(score);
  $('status').textContent = text;
  $('insights').innerHTML = medians.map(([key, name, mid, unit]) =>
    `<li class="flex justify-between gap-2"><span>${name}</span><span class="text-slate-800">${data[key]}${unit} <span class="text-slate-400">(typical ${mid}${unit})</span></span></li>`
  ).join('');
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = payload();
  $('btn').disabled = true;
  $('btn').textContent = 'Predicting…';
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`The API returned error ${res.status}. Check your inputs.`);
    show((await res.json()).Mental_Health_Score, data);
  } catch (err) {
    $('score').textContent = '–';
    cancelAnimationFrame(frame);
    setGauge(0);
    $('insights').innerHTML = '<li>Appears after a prediction.</li>';
    $('status').textContent = err instanceof TypeError
      ? 'Could not reach the API. Check that the server is running and the URL is correct.'
      : err.message;
  } finally {
    $('btn').disabled = false;
    $('btn').textContent = 'Predict score';
  }
});
