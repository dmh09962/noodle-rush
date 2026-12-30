// ---------- Noodle Rush: background music ----------
// music.mp3 is Santa Lucia (Teodoro Cottrau, 1849, public domain) for piano and accordion, and nothing else.
// It is recorded by tools/make_music.py, loads after the game does, and loops through every screen.
const MUSIC = { file: 'music.mp3', start: 0.25, len: 97.92, level: 0.28 };
const Music = {
  live: null, tune: null, loading: false,
  on() { return !SAVE.muted && SAVE.music !== false; },
  refresh() { if (!this.on()) this.stop(); else if (!this.live) this.start(); },
  load() {
    if (this.loading) return;
    this.loading = true;
    fetch(MUSIC.file).then(r => { if (!r.ok) throw new Error('music ' + r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => audio.decodeAudioData(b, ok, no)))
      .then(t => { this.tune = t; this.loading = false; this.refresh(); })
      .catch(() => { this.loading = false; });   // no music is fine; the next tap tries again
  },
  start() {
    // browsers only allow sound after a tap, so this waits for the first one (see below)
    if (!audio || audio.state !== 'running') return;
    if (!this.tune) { this.load(); return; }
    const out = audio.createGain(), s = audio.createBufferSource();
    s.buffer = this.tune; s.loop = true; s.loopStart = MUSIC.start; s.loopEnd = MUSIC.start + MUSIC.len;
    out.gain.setValueAtTime(0, audio.currentTime); out.gain.linearRampToValueAtTime(MUSIC.level, audio.currentTime + 0.8);
    s.connect(out).connect(audio.destination); s.start(0, MUSIC.start);
    this.live = { s, out };
  },
  stop() {
    const L = this.live; if (!L) return;
    this.live = null;
    L.out.gain.cancelScheduledValues(audio.currentTime); L.out.gain.setTargetAtTime(0, audio.currentTime, 0.1);
    L.s.stop(audio.currentTime + 0.8);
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
