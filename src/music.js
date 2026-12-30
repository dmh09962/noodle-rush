// ---------- Noodle Rush: background music ----------
// Three old Italian tunes, all in the public domain, played live by a little band built from Web Audio:
// a mandolin, an accordion, an upright bass and a tambourine. Nothing is downloaded.
//   Tarantella Napoletana (traditional) and Funiculi, Funicula (Luigi Denza, 1880) while the shop is open;
//   Santa Lucia (Teodoro Cottrau, 1849) on the title screen, in the morning and in the garden.
// Melody tokens are note:length, chords are name:length, both counted in eighth notes. R is a rest, + adds a harmony note.
const TARANTELLA = {
  A: { mel: 'A5:2 A5:1 E5:2 E5:1 A5:2 A5:1 E5:2 E5:1 E5:2 E5:1 F5:2 F5:1 F5:1 G5:1 F5:1 F5:2 E5:1 E5:1 F5:1 E5:1 E5:2 D5:1 D5:1 E5:1 D5:1 D5:2 C5:1 C5:1 D5:1 C5:1 C5:2 B4:1 C5:2 B4:1 A4:2 R:1',
    harm: 'Am Am Am Am Am Dm Dm Am Am E7 E7 Am Am E7 E7 Am' },
  B: { mel: 'A4:2 B4:1 C5:1 B4:1 C5:1 D5:1 C5:1 B4:1 C5:1 B4:1 C5:1 D5:1 C5:1 B4:1 C5:1 B4:1 A4:1 G#4:1 A4:1 B4:1 A4:2 R:1 A4:2 B4:1 C5:1 B4:1 C5:1 D5:1 C5:1 D5:1 E5:1 D5:1 E5:1 F5:1 E5:1 D5:1 C5:1 B4:1 A4:1 G#4:1 A4:1 B4:1 A4:2 R:1',
    harm: 'Am Am Dm Am Dm Am E7 Am Am Am Dm Am Dm Am E7 Am' },
  C: { mel: 'G4:1 A4:1 B4:1 C5:1 B4:1 C5:1 E5:1 C5:1 E5:1 G5:2 G5:1 A5:1 G5:1 R:1 G5:2 F5:1 F5:1 G5:1 F5:1 F5:2 E5:1 G4:1 A4:1 B4:1 C5:1 B4:1 C5:1 E5:1 C5:1 E5:1 G5:2 G5:1 G5:1 F#5:1 G5:1 B5:1 A5:1 G5:1 F5:1 E5:1 D5:1 C5:2 R:1',
    harm: 'G7 C C C C G7 G7 C G7 C C C C G7 G7 C' },
};
const FUNICULI = {
  A: { mel: 'D5:1 G5:8 G5:1 F#5:2 F#5:1 D5:2 D5:1 E5:2 E5:1 B4:3 B4:5 B4:1 A4:2 G4:1 G4:6 R:2 B4:1 A4:2 G4:1 G4:7 R:4',
    harm: 'N:1 G G G G G G G G G D7 G G G D7 G G G G:2' },
  B: { mel: 'B4:1 B4:8 B4:1 C#5:2 C#5:1 B4:2 B4:1 C#5:2 C#5:1 B4:3 B4:5 F#4:1 F#4:2 F#4:1 F#4:6 R:2 F#4:1 F#4:2 F#4:1 F#4:7 R:4',
    harm: 'N:1 Bm Bm Bm F#7 Bm F#7 Bm Bm Bm F#7 Bm Bm Bm F#7 Bm Bm Bm Bm:2' },
  C: { mel: 'D5:1 D5:8 D5:1 E5:2 E5:1 D5:2 D5:1 E5:2 E5:1 D5:3 D5:5 A4:1 A4:2 A4:1 A4:6 R:2 A4:1 A4:2 A4:1 A4:7 R:5',
    harm: 'N:1 D D D A7 D A7 D D D A7 D D D A7 D D D D7' },
  D: { mel: 'F#5+D5:3 E5+C5:1 R:2 F#5+D5:3 E5+C5:1 R:2 G5+E5:2 F#5+D5:1 E5+C5:2 G5+E5:1 F#5+D5:3 R:3 F#5+D5:3 E5+C5:1 R:2 F#5+D5:3 E5+C5:1 R:2 G5+E5:2 F#5+D5:1 E5+C5:2 G5+E5:1 D5+B4:2 B4+G4:1 B4+G4:2 B4+G4:1 B4:2 B4:1 B4:2 B4:1 B4+G4:2 B4+G4:1 B4+G4:2 B4+G4:1 B4:2 B4:1 B4:2 B4:1 G5+E5:6 A5:2 G5+E5:1 E5+C5:2 G5+E5:1 D5+B4:2 B4+G4:1 B4+G4:2 C5+A4:1 D5+B4:2 C5+A4:1 B4+G4:2 A4+F#4:1 G4:3 R:3',
    harm: 'D7 D7 D7 D7 D7 D7 D7 D7 D7 D7 D7 D7 D7 D7 G G B7 B7 Em Em B7 B7 Em Em C C G G D7 D7 G G' },
};
const SANTA_LUCIA = {
  A: { mel: 'E5:2 E5:3 A5:1 A5:1 G#5:1 G#5:4 D5:2 D5:3 F#5:1 F#5:1 E5:1 E5:4 C#5:2 F#5:2 E5:2 E5:1 D#5:1 D5:4 D5:2 C#5:2 B4:2 F#5:2 E5:4',
    harm: 'A:6 E7:6 D:6 A:6 F#7:6 Bm:6 E7:6 A:6' },
  B: { mel: 'C#6:2 B5:2 A5:2 G#5:1 F#5:1 B5:4 B5:2 A5:2 F#5:2 D#5:1 E5:1 A5:4 C#6:1 A5:1 A5:1 E5:1 E5:1 C#5:1 D5:1 B5:1 B5:4 B5:2 F#5:3 G#5:1 B5:2 A5:4',
    harm: 'A:6 Bm:6 D:6 A:6 A:6 Bm:6 E7:6 A:6' },
  C: { mel: 'C#6:2 B5:2 A5:2 G#5:1 F#5:1 B5:4 B5:2 A5:2 F#5:2 D#5:1 E5:1 A5:4 C#6:1 A5:1 A5:1 E5:1 E5:1 C#5:1 D5:1 B5:1 B5:4 B5:2 C#6:3 B5:1 B5:2 A5:4',
    harm: 'A:6 Bm:6 D:6 A:6 A:6 Bm:6 E7:6 A:6' },
};
// form: section + who leads (m mandolin, a accordion, b both). unit: seconds per eighth note
const TUNES = {
  tarantella: { parts: TARANTELLA, unit: 0.158, up: 0, swing: true, form: 'Am Ab Bm Bm Ca Cb Am Ab Ba Bb Cm Cb Ab' },
  funiculi: { parts: FUNICULI, unit: 0.166, up: 0, swing: true, form: 'Am Am Bm Ca Db Db Aa Aa Bm Cm Db Db' },
  lucia: { parts: SANTA_LUCIA, unit: 0.33, up: -7, swing: false, form: 'Am Bm Cm Aa Bb Cb' },
};
const PLAYLISTS = { busy: ['tarantella', 'funiculi'], calm: ['lucia'] };
const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = s => PITCH[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (Number(s.slice(-1)) + 1);
const hzOf = m => 440 * Math.pow(2, (m - 69) / 12);

// Turns a tune into a flat list of band events, in seconds from its start.
function arrange(tune) {
  const ev = [], u = tune.unit;
  let at = 0;
  for (const f of tune.form.split(' ')) {
    const part = tune.parts[f[0]], lead = f[1];
    let t = at;
    for (const tok of part.mel.split(' ')) {
      const [n, l] = tok.split(':'), len = Number(l) * u;
      if (n !== 'R') n.split('+').forEach((p, i) => {
        const m = midiOf(p) + tune.up, v = i ? 0.6 : 1;
        if (lead !== 'a') ev.push({ t, k: 'mando', m, len, v });
        if (lead !== 'm') ev.push({ t, k: 'reed', m: lead === 'b' ? m - 12 : m, len, v: lead === 'b' ? v * 0.55 : v });
      });
      t += len;
    }
    let h = at, step = 0;
    for (const tok of part.harm.split(' ')) {
      const [name, l] = tok.split(':'), n = Number(l || 3);
      if (name !== 'N') {
        const root = PITCH[name[0]] + (name[1] === '#' ? 1 : 0) + tune.up, minor = /m/.test(name), seven = /7/.test(name);
        const bass = 40 + (((root - 40) % 12) + 12) % 12, fifth = bass + 7 > 51 ? bass - 5 : bass + 7;
        const chord = [0, minor ? 3 : 4, seven ? 10 : 7].map(i => 55 + (((root + i - 55) % 12) + 12) % 12);
        ev.push({ t: h, k: 'bass', m: step % 2 ? fifth : bass, len: (tune.swing ? 2 : 3) * u, v: 1 });
        for (const b of tune.swing ? [2] : [2, 4]) if (b < n) for (const m of chord) ev.push({ t: h + b * u, k: 'chord', m, len: u * (tune.swing ? 0.8 : 1.3), v: 1 });
        if (tune.swing) { ev.push({ t: h, k: 'shake', len: 0.05, v: 1 }); if (n > 2) ev.push({ t: h + 2 * u, k: 'shake', len: 0.04, v: 0.55 }); }
        step++;
      }
      h += n * u;
    }
    at = t;
  }
  return { ev: ev.sort((a, b) => a.t - b.t), len: at };
}

// The instruments. One band belongs to one audio context and keeps its plucked string samples.
class Band {
  constructor(ctx) {
    this.ctx = ctx; this.strings = {};
    const n = Math.floor(ctx.sampleRate * 0.1), R = rng(77);
    this.noise = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
  }
  // a plucked string (Karplus-Strong). The mandolin has pairs of strings, tuned a hair apart.
  string(m, bass) {
    const key = (bass ? 'b' : 'm') + m;
    if (this.strings[key]) return this.strings[key];
    const sr = this.ctx.sampleRate, len = Math.floor(sr * (bass ? 0.9 : 0.8)), buf = this.ctx.createBuffer(1, len, sr), out = buf.getChannelData(0), R = rng(m * 31 + 5);
    for (const cents of bass ? [0] : [-4, 4]) {
      const d = sr / (hzOf(m) * Math.pow(2, cents / 1200)) - 0.5, n0 = Math.floor(d), fr = d - n0, y = new Float32Array(len), keep = bass ? 0.992 : 0.9965;
      let lp = 0; const soft = bass ? 0.12 : 0.55;
      for (let i = 0; i < len; i++) {
        let x = 0;
        if (i <= n0) { lp += soft * ((R() * 2 - 1) - lp); x = lp; }
        const at = j => j >= 0 ? y[j] : 0;
        const a = (1 - fr) * at(i - n0) + fr * at(i - n0 - 1), b = (1 - fr) * at(i - n0 - 1) + fr * at(i - n0 - 2);
        y[i] = x + (i > n0 ? keep * 0.5 * (a + b) : 0);
        out[i] += y[i];
      }
    }
    let mean = 0, peak = 0;
    for (let i = 0; i < len; i++) mean += out[i] / len;
    for (let i = 0; i < len; i++) { out[i] = (out[i] - mean) * Math.min(1, (len - i) / (sr * 0.08)); peak = Math.max(peak, Math.abs(out[i])); }
    for (let i = 0; i < len; i++) out[i] /= peak || 1;
    return this.strings[key] = buf;
  }
  pluck(out, m, t, vol, hold, bass) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = this.string(m, bass);
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + hold); g.gain.linearRampToValueAtTime(0, t + hold + 0.06);
    s.connect(g).connect(out); s.start(t); s.stop(t + hold + 0.07);
  }
  // an accordion reed: two sawtooth waves a hair apart, softened. Kept as a sample so phones only have to play it back.
  reedSample(m, cut) {
    const key = 'r' + cut + '_' + m;
    if (this.strings[key]) return this.strings[key];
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
    return this.strings[key] = buf;
  }
  reed(out, m, t, len, vol, cut) {
    const c = this.ctx, g = c.createGain(), s = c.createBufferSource(), end = t + Math.min(1.5, Math.max(0.07, len * 0.92));
    s.buffer = this.reedSample(m, cut);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.025); g.gain.setValueAtTime(vol, end - 0.03); g.gain.linearRampToValueAtTime(0, end + 0.03);
    s.connect(g).connect(out); s.start(t); s.stop(end + 0.05);
  }
  play(e, t, out) {
    if (e.k === 'mando') {
      // long notes get the mandolin's fast tremolo
      if (e.len < 0.45) this.pluck(out, e.m, t, 0.3 * e.v, Math.min(0.7, e.len * 1.1));
      else { const n = Math.floor(e.len * 0.94 / 0.078); for (let i = 0; i < n; i++) this.pluck(out, e.m, t + i * 0.078, (i ? 0.15 + 0.04 * (i % 2) : 0.28) * e.v, i === n - 1 ? 0.2 : 0.09); }
    } else if (e.k === 'reed') this.reed(out, e.m, t, e.len, 0.075 * e.v, 2400);
    else if (e.k === 'chord') this.reed(out, e.m, t, e.len, 0.026, 1500);
    else if (e.k === 'bass') this.pluck(out, e.m, t, 0.3, e.len, true);
    else {
      const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noise; f.type = 'highpass'; f.frequency.value = 6500;
      g.gain.setValueAtTime(0.045 * e.v, t); g.gain.exponentialRampToValueAtTime(0.001, t + e.len + 0.03);
      s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + e.len + 0.04);
    }
  }
}

const MUSIC_LEVEL = 0.4;
const Music = {
  mood: null, live: null, band: null, scores: {}, spot: { busy: 0, calm: 0 },
  on() { return !SAVE.muted && SAVE.music !== false; },
  // each screen says what it wants: 'busy', 'calm', or null for silence
  set(mood) { if (this.mood !== mood) { this.mood = mood; this.stop(); } this.refresh(); },
  refresh() { if (!this.on() || !this.mood) this.stop(); else if (!this.live) this.start(); },
  start() {
    // browsers only allow sound after a tap, so this waits for the first one (see below)
    if (!audio || audio.state !== 'running') return;
    if (!this.band) this.band = new Band(audio);
    const out = audio.createGain(); out.gain.value = MUSIC_LEVEL; out.connect(audio.destination);
    const live = this.live = { out, mood: this.mood, next: audio.currentTime + 0.5, i: 0, score: null };
    live.timer = setInterval(() => this.feed(live), 120);
  },
  feed(L) {
    if (audio.state !== 'running') return;
    // hand the audio clock everything due in the next second, so a slow frame never causes a gap
    const until = audio.currentTime + 1;
    for (let guard = 0; guard < 400; guard++) {
      if (!L.score) {
        const list = PLAYLISTS[L.mood], id = list[this.spot[L.mood]++ % list.length];
        L.score = this.scores[id] || (this.scores[id] = arrange(TUNES[id])); L.i = 0; L.at = L.next;
      }
      const e = L.score.ev[L.i];
      if (!e) { L.next = L.at + L.score.len + 1.6; L.score = null; if (L.next > until) { L.next = Math.max(L.next, audio.currentTime); return this.wait(L); } continue; }
      if (L.at + e.t > until) return;
      if (L.at + e.t >= audio.currentTime) this.band.play(e, L.at + e.t, L.out);
      L.i++;
    }
  },
  wait(L) { clearInterval(L.timer); L.timer = setInterval(() => { if (audio.state === 'running' && L.next < audio.currentTime + 1) { clearInterval(L.timer); L.timer = setInterval(() => this.feed(L), 120); } }, 120); },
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
