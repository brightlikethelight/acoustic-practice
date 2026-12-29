/* Offline, mono practice checks. No recording, persistence or network access here. */
(() => {
  'use strict';

  function median(values) {
    const a = [...values].sort((x, y) => x - y);
    return (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2;
  }

  // Energy in 5 ms blocks. Remove DC with a first-order 40 Hz high-pass filter.
  function envelope(samples, rate) {
    const size = Math.round(rate * 0.005);
    const alpha = Math.exp(-2 * Math.PI * 40 / rate);
    const rms = [];
    let base = samples[0], peak = 0;
    for (let i = 0; i < samples.length; i += size) {
      let sum = 0;
      const end = Math.min(i + size, samples.length);
      for (let j = i; j < end; ++j) {
        const d = samples[j] - base;
        base += (1 - alpha) * d;
        sum += d * d;
      }
      const value = Math.sqrt(sum / size);
      rms.push(value);
      peak = Math.max(peak, value);
    }
    return { rms, peak, step: 1000 * size / rate };
  }

  function timing(samples, sampleRate, bpm) {
    const fail = reason => ({ok: false, reason, hits: 0, missed: 0, extra: 0,
      medianMs: 0, jitterMs: 0, offsets: []});
    if (!(sampleRate >= 8000 && sampleRate <= 384000 && bpm >= 20 && bpm <= 300))
      return fail('Choose a tempo between 20 and 300 BPM and a standard recording rate.');
    const period = 60000 / bpm;
    if (!samples || samples.length / sampleRate < 2.5 * period / 1000)
      return fail('Play at least four steady downstrokes, one per click.');

    const {rms, peak, step} = envelope(samples, sampleRate);
    if (!(peak > 0.002)) return fail('Too quiet. Move the microphone closer.');
    const sorted = [...rms].sort((a, b) => a - b);
    const floor = sorted[Math.floor(rms.length * 0.2)];
    const gate = Math.max(0.001, peak * 0.06, floor * 1.7);
    const attacks = [];
    // Compare sudden rises against the preceding 60 ms. Merge all strings of
    // one brush of the hand into one event, including any fret transients.
    const lockout = Math.min(115, period * 0.4);
    for (let i = 0; i < rms.length; ++i) {
      if (rms[i] < gate || i * step - attacks[attacks.length - 1] < lockout) continue;
      const local = i ? median(rms.slice(Math.max(0, i - 12), i)) : floor;
      if (rms[i] > local * 1.8) attacks.push(i * step);
    }
    if (attacks.length < 4)
      return fail('Need four clear attacks. Mute between downstrokes and use headphones.');

    // Relative grid cancels a constant device latency. It cannot measure the
    // player's absolute delay to a click, or missing beats outside this span.
    const offsets = [];
    let extra = 0;
    for (const t of attacks) {
      const beat = Math.round((t - attacks[0]) / period);
      const drift = t - attacks[0] - beat * period;
      if (Math.abs(drift) > period * 0.35) {
        ++extra;
        continue;
      }
      while (offsets.length <= beat) offsets.push(null);
      if (offsets[beat] !== null) ++extra;
      if (offsets[beat] === null || Math.abs(drift) < Math.abs(offsets[beat]))
        offsets[beat] = Math.round(drift);
    }
    const matched = offsets.filter(x => x !== null);
    const hits = matched.length;
    if (hits < 4 || hits < offsets.length * 0.6 || hits < attacks.length * 0.7)
      return fail('Unclear pulse. Check the tempo, silence other sounds and play one stroke per click.');
    // The reference stroke has zero offset by definition, so omit it from statistics.
    const measured = matched.slice(1);
    const medianMs = median(measured);
    const jitterMs = median(measured.map(x => Math.abs(x - medianMs)));
    if (jitterMs > 0.16 * period)
      return fail('Pulse is difficult to identify. Try a slower, even downstroke exercise.');
    return {ok: true, reason: '', hits, missed: offsets.length - hits, extra,
      medianMs, jitterMs, offsets, firstMs: attacks[0]};
  }

  // Normalized autocorrelation over a short frame. Prefer the first strong
  // local maximum to avoid reporting multiples of the period. Interpolate
  // between adjacent samples for higher notes with short periods.
  function fundamental(frame, rate) {
    const max = Math.ceil(rate / 65);
    const min = Math.floor(rate / 1200);
    const corr = new Float64Array(max + 2);
    for (let lag = min - 1; lag <= max + 1; ++lag) {
      let cross = 0, energy = 0;
      for (let i = lag; i < frame.length; ++i) {
        const x = frame[i], y = frame[i - lag];
        cross += x * y;
        energy += x * x + y * y;
      }
      corr[lag] = 2 * cross / (energy || 1);
    }
    const peaks = [];
    let best = 0;
    for (let lag = min; lag <= max; ++lag) {
      const left = corr[lag - 1], mid = corr[lag], right = corr[lag + 1];
      if (mid < 0.7 || mid <= left || mid < right) continue;
      const delta = 0.5 * (left - right) / (left + right - 2 * mid);
      const value = mid - 0.25 * (left - right) * delta;
      best = Math.max(best, value);
      peaks.push({value, hz: rate / (lag + delta)});
    }
    return peaks.find(p => p.value >= Math.max(0.8, 0.95 * best))?.hz;
  }

  function pitch(samples, sampleRate) {
    const fail = reason => ({ok: false, reason, hz: 0});
    if (!samples || !(sampleRate >= 8000 && sampleRate <= 384000) ||
        samples.length < 0.16 * sampleRate)
      return fail('Pluck one string and let it ring for half a second.');
    const {rms, peak, step} = envelope(samples, sampleRate);
    if (!(peak > 0.002)) return fail('Too quiet. Move closer and pluck one string.');
    const skip = Math.max(1, Math.floor(sampleRate / 11025));
    const rate = sampleRate / skip;
    const width = Math.round(rate * 0.08);
    const frame = new Float32Array(width);
    const frequencies = [];
    // Prefer a sustained 200 ms region over a single sharp tap, e.g. the
    // sound of touching the phone to stop recording.
    const span = Math.min(rms.length, Math.round(200 / step));
    let sumRms = 0, strongest = 0, first = 0;
    for (let i = 0; i < rms.length; ++i) {
      sumRms += rms[i];
      if (i >= span) sumRms -= rms[i - span];
      if (i >= span - 1 && sumRms > strongest) {
        strongest = sumRms;
        first = i - span + 1;
      }
    }
    const start = Math.floor((first * step + 10) * sampleRate / 1000);
    for (let n = 0; n < 7; ++n) {
      const pos = start + Math.round(n * 0.035 * sampleRate);
      if (pos + width * skip > samples.length) break;
      let sum = 0;
      for (let i = 0; i < width; ++i) {
        let v = 0;
        for (let k = 0; k < skip; ++k) v += samples[pos + i * skip + k];
        frame[i] = v / skip;
        sum += frame[i];
      }
      let energy = 0;
      for (let i = 0; i < width; ++i) {
        frame[i] -= sum / width;
        energy += frame[i] ** 2;
      }
      if (energy / width > 1e-6) {
        const hz = fundamental(frame, rate);
        if (hz) frequencies.push(hz);
      }
    }
    if (frequencies.length >= 3) {
      const center = median(frequencies);
      const stable = frequencies.filter(hz => Math.abs(hz / center - 1) < 0.013);
      if (stable.length >= 3 && stable.length >= frequencies.length * 0.7)
        return {ok: true, reason: '', hz: median(stable)};
    }
    return fail('No stable note. Mute the other strings, then pluck once and let it ring.');
  }

  globalThis.Analysis = {timing, pitch};
})();
