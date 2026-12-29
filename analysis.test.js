// Run with node analysis.test.js. All recordings are deterministic synthetic fixtures.
require('./analysis.js');
const {timing, pitch} = globalThis.Analysis;
let checks = 0;
function check(condition, detail) {
  if (!condition) throw new Error(detail);
  ++checks;
}

let seed = 17;
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}

function fixture(rate, duration, level = 0) {
  const samples = new Float32Array(Math.ceil(rate * duration));
  if (level) for (let i = 0; i < samples.length; ++i) samples[i] = noise() * level;
  return samples;
}

function pluck(samples, rate, start, hz, amplitude = 0.25, fade = 5) {
  const offset = Math.round(start * rate);
  for (let i = offset; i < samples.length; ++i) {
    const t = (i - offset) / rate;
    const angle = 2 * Math.PI * hz * t;
    samples[i] += amplitude * Math.exp(-fade * t) *
      (Math.sin(angle) + 1.2 * Math.sin(2 * angle) + 0.6 * Math.sin(3 * angle));
  }
}

for (const rate of [16000, 44100, 48000]) {
  const steady = Float32Array.from({length: rate}, (_, i) => 0.03 * Math.sin(2 * Math.PI * 220 * i / rate));
  steady[rate - 10] = 1;
  check(Math.abs(pitch(steady, rate).hz - 220) < 1, 'Tap at end of 220 Hz tone at ' + rate);
  for (const hz of [82.41, 110, 146.83, 196, 246.94, 329.63, 415.3, 659.26, 987.77]) {
    const samples = fixture(rate, 1.2, 0.003);
    pluck(samples, rate, 0.145, hz);
    const note = pitch(samples, rate);
    check(note.ok && Math.abs(1200 * Math.log2(note.hz / hz)) < 5, 'Pitch ' + rate + ' ' + hz + ' ' + JSON.stringify(note));
  }
  for (const bpm of [60, 85, 120]) {
    const beat = 60 / bpm;
    const samples = fixture(rate, 9 * beat, 0.002);
    for (let i = 0; i < 8; ++i) {
      if (i === 3) continue;
      const t = 0.175 + beat * i + 0.01 * i;
      [98, 123.47, 146.83, 196, 246.94, 392].forEach((hz, n) =>
        pluck(samples, rate, t + n * 0.008, hz, 0.045, 5));
    }
    const r = timing(samples, rate, bpm);
    const msg = 'Drifting ' + rate + ' ' + bpm + ' ' + JSON.stringify(r);
    check(r.ok && r.hits === 7 && r.missed === 1 && r.extra === 0, msg);
    check(r.offsets[3] === null && Math.abs(r.medianMs - 45) <= 7 && Math.abs(r.jitterMs - 20) <= 8, msg);
  }
  const clicks = fixture(rate, 7);
  for (const t of [0.2, 1.17, 2.17, 2.68, 3.17, 4.17, 5.17]) clicks[Math.round(t * rate)] = 0.6;
  const result = timing(clicks, rate, 60);
  check(result.ok && result.extra === 1 && result.hits === 6 && Math.abs(result.medianMs + 30) < 7, 'Clicks ' + JSON.stringify(result));
  for (const bad of [fixture(rate, 5), fixture(rate, 5, 0.15), fixture(rate, 0.1, 0.8), fixture(rate, 5).fill(0.2)]) {
    check(!pitch(bad, rate).ok && !timing(bad, rate, 90).ok, 'Bad fixture passed at ' + rate);
  }
}
console.log(checks + ' synthetic guitar analysis checks passed.');
