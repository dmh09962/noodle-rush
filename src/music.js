// ---------- Noodle Rush: background music ----------
// Santa Lucia (Teodoro Cottrau, 1849, public domain), played live by a little band built from Web Audio:
// an accordion and an upright bass. Nothing is downloaded. (Players found the mandolin annoying, so it is gone.)
// Melody tokens are note:length, chords are name:length, both counted in eighth notes. R is a rest, + adds a harmony note.
const SANTA_LUCIA = {
  A: { mel: 'E5:2 E5:3 A5:1 A5:1 G#5:1 G#5:4 D5:2 D5:3 F#5:1 F#5:1 E5:1 E5:4 C#5:2 F#5:2 E5:2 E5:1 D#5:1 D5:4 D5:2 C#5:2 B4:2 F#5:2 E5:4',
    harm: 'A:6 E7:6 D:6 A:6 F#7:6 Bm:6 E7:6 A:6' },
  B: { mel: 'C#6:2 B5:2 A5:2 G#5:1 F#5:1 B5:4 B5:2 A5:2 F#5:2 D#5:1 E5:1 A5:4 C#6:1 A5:1 A5:1 E5:1 E5:1 C#5:1 D5:1 B5:1 B5:4 B5:2 F#5:3 G#5:1 B5:2 A5:4',
    harm: 'A:6 Bm:6 D:6 A:6 A:6 Bm:6 E7:6 A:6' },
  C: { mel: 'C#6:2 B5:2 A5:2 G#5:1 F#5:1 B5:4 B5:2 A5:2 F#5:2 D#5:1 E5:1 A5:4 C#6:1 A5:1 A5:1 E5:1 E5:1 C#5:1 D5:1 B5:1 B5:4 B5:2 C#6:3 B5:1 B5:2 A5:4',
    harm: 'A:6 Bm:6 D:6 A:6 A:6 Bm:6 E7:6 A:6' },
};
// form: section + register (h high, l an octave lower). unit: seconds per eighth note
const TUNE = { parts: SANTA_LUCIA, unit: 0.33, up: -7, form: 'Ah Bh Ch Al Bl Ch' };
const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = s => PITCH[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (Number(s.slice(-1)) + 1);
const hzOf = m => 440 * Math.pow(2, (m - 69) / 12);

// Turns a tune into a flat list of band events, in seconds from its start.
function arrange(tune) {
  const ev = [], u = tune.unit;
  let at = 0;
  for (const f of tune.form.split(' ')) {
    const part = tune.parts[f[0]], low = f[1] === 'l' ? 12 : 0;
    let t = at;
    for (const tok of part.mel.split(' ')) {
      const [n, l] = tok.split(':'), len = Number(l) * u;
      if (n !== 'R') n.split('+').forEach((p, i) => {
        ev.push({ t, k: 'reed', m: midiOf(p) + tune.up - low, len, v: i ? 0.6 : 1 });
      });
      t += len;
    }
    let h = at, step = 0;   // one chord to a bar: bass on the first beat, accordion on the other two
    for (const tok of part.harm.split(' ')) {
      const [name, l] = tok.split(':'), n = Number(l);
      const root = PITCH[name[0]] + (name[1] === '#' ? 1 : 0) + tune.up, minor = /m/.test(name), seven = /7/.test(name);
      const bass = 40 + (((root - 40) % 12) + 12) % 12, fifth = bass + 7 > 51 ? bass - 5 : bass + 7;
      const chord = [0, minor ? 3 : 4, seven ? 10 : 7].map(i => 55 + (((root + i - 55) % 12) + 12) % 12);
      ev.push({ t: h, k: 'bass', m: step % 2 ? fifth : bass, len: 3 * u, v: 1 });
      for (const b of [2, 4]) for (const m of chord) ev.push({ t: h + b * u, k: 'chord', m, len: u * 1.3, v: 1 });
      step++;
      h += n * u;
    }
    at = t;
  }
  return { ev: ev.sort((a, b) => a.t - b.t), len: at };
}

// The instruments. One band belongs to one audio context and keeps its note samples.
class Band {
  constructor(ctx) {
    this.ctx = ctx; this.samples = {};
  }
  // an upright bass note (Karplus-Strong)
  bassSample(m) {
    const key = 'b' + m;
    if (this.samples[key]) return this.samples[key];
    const sr = this.ctx.sampleRate, len = Math.floor(sr * 0.9), buf = this.ctx.createBuffer(1, len, sr), out = buf.getChannelData(0), R = rng(m * 31 + 5);
    const d = sr / hzOf(m) - 0.5, n0 = Math.floor(d), fr = d - n0, at = j => j >= 0 ? out[j] : 0;
    let lp = 0, mean = 0, peak = 0;
    for (let i = 0; i < len; i++) {
      if (i <= n0) { lp += 0.12 * ((R() * 2 - 1) - lp); out[i] = lp; }
      else out[i] = 0.496 * ((1 - fr) * at(i - n0) + at(i - n0 - 1) + fr * at(i - n0 - 2));
    }
    for (let i = 0; i < len; i++) mean += out[i] / len;
    for (let i = 0; i < len; i++) { out[i] = (out[i] - mean) * Math.min(1, (len - i) / (sr * 0.08)); peak = Math.max(peak, Math.abs(out[i])); }
    for (let i = 0; i < len; i++) out[i] /= peak || 1;
    return this.samples[key] = buf;
  }
  bass(out, m, t, vol, hold) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = this.bassSample(m);
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + hold); g.gain.linearRampToValueAtTime(0, t + hold + 0.06);
    s.connect(g).connect(out); s.start(t); s.stop(t + hold + 0.07);
  }
  // an accordion reed: two sawtooth waves a hair apart, softened. Kept as a sample so phones only have to play it back.
  reedSample(m, cut) {
    const key = 'r' + cut + '_' + m;
    if (this.samples[key]) return this.samples[key];
    const sr = this.ctx.sampleRate, len = Math.floor(sr * 1.6), buf = this.ctx.createBuffer(1, len, sr), out = buf.getChannelData(0);
    for (const cents of [-6, 6]) {
      const w = 2 * Math.PI * hzOf(m) * Math.pow(2, cents / 1200) / sr;
      for (let h = 1; h * w < Math.PI * 0.8 && h <= 14; h++) {
        const f = h * w * sr / (2 * Math.PI), a = 0.5 / h / (1 + Math.pow(f / cut, 4)); if (a < 0.002) break;
        // a turning pointer instead of Math.sin for every sample
        const cr = Math.cos(h * w), ci = Math.sin(h * w); let x = 1, y = 0;
        for (let i = 0; i < len; i++) { out[i] += a * y; const q = x * cr - y * ci; y = x * ci + y * cr; x = q; }
      }
    }
    return this.samples[key] = buf;
  }
  reed(out, m, t, len, vol, cut) {
    const c = this.ctx, g = c.createGain(), s = c.createBufferSource(), end = t + Math.min(1.5, Math.max(0.07, len * 0.92));
    s.buffer = this.reedSample(m, cut);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.025); g.gain.setValueAtTime(vol, end - 0.03); g.gain.linearRampToValueAtTime(0, end + 0.03);
    s.connect(g).connect(out); s.start(t); s.stop(end + 0.05);
  }
  play(e, t, out) {
    if (e.k === 'reed') this.reed(out, e.m, t, e.len, 0.075 * e.v, 2400);
    else if (e.k === 'chord') this.reed(out, e.m, t, e.len, 0.026, 1500);
    else this.bass(out, e.m, t, 0.3, e.len);
  }
}

const MUSIC_LEVEL = 0.4;
const Music = {
  wanted: false, live: null, band: null, score: null,
  on() { return !SAVE.muted && SAVE.music !== false; },
  // each screen says whether it wants the music; it carries on without a break from one screen to the next
  set(wanted) { this.wanted = wanted; this.refresh(); },
  refresh() { if (!this.on() || !this.wanted) this.stop(); else if (!this.live) this.start(); },
  start() {
    // browsers only allow sound after a tap, so this waits for the first one (see below)
    if (!audio || audio.state !== 'running') return;
    if (!this.band) { this.band = new Band(audio); this.score = arrange(TUNE); }
    const out = audio.createGain(); out.gain.value = MUSIC_LEVEL; out.connect(audio.destination);
    const live = this.live = { out, at: audio.currentTime + 0.5, i: 0 };
    live.timer = setInterval(() => this.feed(live), 120);
  },
  feed(L) {
    if (audio.state !== 'running') return;
    // hand the audio clock everything due in the next second, so a slow frame never causes a gap
    const until = audio.currentTime + 1, { ev, len } = this.score;
    for (;;) {
      if (L.i >= ev.length) { L.i = 0; L.at += len + 1.6; }   // a short breath, then from the top
      const t = L.at + ev[L.i].t;
      if (t > until) return;
      if (t >= audio.currentTime) this.band.play(ev[L.i], t, L.out);
      L.i++;
    }
  },
  stop() {
    const L = this.live; if (!L) return;
    this.live = null; clearInterval(L.timer);
    try { L.out.gain.setTargetAtTime(0, audio.currentTime, 0.12); } catch (e) {}
    setTimeout(() => L.out.disconnect(), 900);
  },
};
function toggleSound() { SAVE.muted = !SAVE.muted; writeSave(); Music.refresh(); }
// turning music on while everything is muted brings the sound back too
function toggleMusic() { const on = !Music.on(); SAVE.music = on; if (on) SAVE.muted = false; writeSave(); wakeAudio(); Music.refresh(); }
const soundLabel = () => SAVE.muted ? 'Sound: off' : 'Sound: on';
const musicLabel = () => Music.on() ? 'Music: on' : 'Music: off';

function wakeAudio() {
  if (SAVE.muted || document.hidden) return;
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'running') Music.refresh();
    else audio.resume().then(() => Music.refresh()).catch(() => {});
  } catch (e) { /* sound is optional */ }
}
for (const type of ['pointerup', 'touchend', 'keydown']) window.addEventListener(type, wakeAudio, true);
// go quiet when the player switches tabs or apps, and pick up where the tune left off
document.addEventListener('visibilitychange', () => { if (!audio) return; if (document.hidden) audio.suspend().catch(() => {}); else wakeAudio(); });
