"""Records the background music: Santa Lucia (Teodoro Cottrau, 1849, public domain) for piano and accordion.

Needs fluidsynth, ffmpeg, the mido and numpy Python packages, and the FluidR3 General MIDI soundfont by Frank Wen
(MIT license; on Ubuntu: apt install fluidsynth fluid-soundfont-gm). Run from the repo root; it writes music.mp3.
There are only two instruments, and neither is plucked.
"""
import random, subprocess, sys, tempfile, os
import mido, numpy as np
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 44100
EIGHTH = 0.34          # seconds
PRE, POST = 0.25, 0.4  # a little extra either side of the loop, so MP3 padding never makes a click
PIANO, ACCORDION = 0, 21

# melody in D major, note:length in eighths
A = 'A4:2 A4:3 D5:1 D5:1 C#5:1 C#5:4 G4:2 G4:3 B4:1 B4:1 A4:1 A4:4 F#4:2 B4:2 A4:2 A4:1 G#4:1 G4:4 G4:2 F#4:2 E4:2 B4:2 A4:4'
B = 'F#5:2 E5:2 D5:2 C#5:1 B4:1 E5:4 E5:2 D5:2 B4:2 G#4:1 A4:1 D5:4 F#5:1 D5:1 D5:1 A4:1 A4:1 F#4:1 G4:1 E5:1 E5:4 E5:2 B4:3 C#5:1 E5:2 D5:4'
C = 'F#5:2 E5:2 D5:2 C#5:1 B4:1 E5:4 E5:2 D5:2 B4:2 G#4:1 A4:1 D5:4 F#5:1 D5:1 D5:1 A4:1 A4:1 F#4:1 G4:1 E5:1 E5:4 E5:2 F#5:3 E5:1 E5:2 D5:4'
HA, HB = 'D A7 G D B7 Em A7 D', 'D Em G D D Em A7 D'
# left hand: bass note, then a close chord under the melody
CHORDS = {'D': ('D2', 'F#3 A3 D4'), 'A7': ('A2', 'G3 A3 C#4'), 'G': ('G2', 'G3 B3 D4'), 'B7': ('B2', 'F#3 A3 D#4'), 'Em': ('E2', 'G3 B3 E4')}
# who has the tune each time round: p piano, a accordion, both
FORM = [(A, HA, 'p'), (B, HB, 'a'), (C, HB, 'both'), (A, HA, 'a'), (B, HB, 'p'), (C, HB, 'both')]

PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(n): return PC[n[0]] + ('#' in n) + 12 * (int(n[-1]) + 1)

def song(t0, out, rnd):
    """adds one time through the song, starting at t0 seconds; returns its length"""
    t = t0
    def note(ch, m, at, dur, vel): out.append((at, 1, ch, m, int(vel))); out.append((at + dur, 0, ch, m, 0))
    def cc(ch, num, at, v): out.append((at, 2, ch, num, int(v)))
    soft = lambda: rnd.uniform(-0.008, 0.008) + 0.01
    for mel, harm, lead in FORM:
        x = 0
        for tok in mel.split():
            n, l = tok.split(':'); l = int(l); bar, beat = divmod(x, 6)
            at = t + x * EIGHTH
            shape = [0, 4, 7, 4, 4, 9, 5, -3][bar] + (4 if beat == 0 else 0)   # each phrase rises, then settles
            m = midi(n)
            if lead in ('p', 'both'): note(0, m, at + soft(), l * EIGHTH * 1.02, (74 if lead == 'p' else 64) + shape)
            if lead == 'p' : note(0, m - 12, at + soft() + 0.006, l * EIGHTH, 46 + shape)     # octaves give the piano a round, warm sound
            if lead in ('a', 'both'): note(1, m, at, l * EIGHTH * 0.97, 78 + shape)
            x += l
        for i, h in enumerate(harm.split()):
            b = t + i * 6 * EIGHTH; bass, ch = CHORDS[h]; notes = [midi(q) for q in ch.split()]
            # pedal down through each bar, lifted as the harmony changes
            cc(0, 64, b + 0.04, 127); cc(0, 64, b + 6 * EIGHTH - 0.02, 0)
            note(0, midi(bass), b + soft(), 5.8 * EIGHTH, 58)
            note(0, midi(bass) + 12, b + soft(), 5.8 * EIGHTH, 46)
            for beat in (2, 4):
                for q in notes: note(0, q, b + beat * EIGHTH + soft(), 1.9 * EIGHTH, 40 if beat == 2 else 36)
            # the accordion breathes under the piano's verses with long held chords
            if lead == 'p':
                for q in notes: note(2, q, b, 5.9 * EIGHTH, 50)
            cc(1, 11, b, 100); cc(1, 11, b + 3 * EIGHTH, 112)
        t += x * EIGHTH
    return t - t0

def main():
    rnd = random.Random(1849); ev = []
    n = song(0, ev, rnd); rnd = random.Random(1849); song(n, ev, rnd); rnd = random.Random(1849); song(2 * n, ev, rnd)
    mid = mido.MidiFile(ticks_per_beat=1000); tr = mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=1000000))   # one beat is one second
    for ch, prog, vol, pan in ((0, PIANO, 104, 54), (1, ACCORDION, 116, 74), (2, ACCORDION, 82, 80)):
        tr.append(mido.Message('program_change', channel=ch, program=prog))
        for num, v in ((7, vol), (10, pan), (91, 45)): tr.append(mido.Message('control_change', channel=ch, control=num, value=v))
    now = 0
    for at, kind, ch, a, b in sorted(ev, key=lambda e: (max(0, e[0]), e[1])):
        tick = round(max(0, at) * 1000); d = tick - now; now = tick
        tr.append(mido.Message('control_change', channel=ch, control=a, value=b, time=d) if kind == 2 else
                  mido.Message('note_on' if kind else 'note_off', channel=ch, note=a, velocity=b, time=d))
    with tempfile.TemporaryDirectory() as tmp:
        mid.save(tmp + '/s.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', str(SR), '-o', 'synth.chorus.active=0', '-o', 'synth.reverb.room-size=0.5',
                        '-o', 'synth.reverb.level=0.5', '-O', 's16', '-T', 'wav', '-F', tmp + '/s.wav', SF2, tmp + '/s.mid'], check=True)
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', tmp + '/s.wav', '-f', 's16le', '-ac', '2', '-'], check=True, capture_output=True).stdout
        x = np.frombuffer(raw, np.int16).reshape(-1, 2) / 32768
        # cut the middle pass, so the last chord rings into the first bar when it loops
        cut = x[round((n - PRE) * SR):round((2 * n + POST) * SR)].copy()
        cut *= 0.7 / np.abs(cut).max()
        (cut * 32767).astype(np.int16).tofile(tmp + '/c.pcm')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', tmp + '/c.pcm', '-b:a', '80k', 'music.mp3'], check=True)
    print('loop: { start: %s, len: %s }' % (PRE, round(n, 3)), os.path.getsize('music.mp3'), 'bytes; rms %.1f dB' % (20 * np.log10(np.sqrt((cut ** 2).mean()))))
main()
