"""
Generate original copyright-free KILOWASH promo music beds + procedural laundromat SFX.
All audio is synthesized deterministically at 48 kHz 16-bit stereo PCM.
SFX waveforms mirror src/utils/laundrySfx.ts (tactile clicks, rotary dial, brush hiss, spin, chime).
"""
from __future__ import annotations

import os
import wave
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
SFX_DIR = os.path.join(PUBLIC, "sfx")


def write_wav(path: str, stereo: np.ndarray) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    peak = float(np.max(np.abs(stereo))) if stereo.size else 1.0
    if peak > 0.96:
        stereo = stereo * (0.96 / peak)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    interleaved = np.empty((pcm.shape[1] * 2,), dtype=np.int16)
    interleaved[0::2] = pcm[0]
    interleaved[1::2] = pcm[1]
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())


def one_pole_lp(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    rc = 1.0 / (2.0 * np.pi * cutoff_hz)
    dt = 1.0 / SR
    a = dt / (rc + dt)
    out = np.empty_like(x)
    y = 0.0
    for i in range(len(x)):
        y += a * (x[i] - y)
        out[i] = y
    return out


def fft_bandpass(x: np.ndarray, low_hz: float, high_hz: float) -> np.ndarray:
    spec = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(len(x), 1.0 / SR)
    mask = ((freqs >= low_hz) & (freqs <= high_hz)).astype(np.float64)
    # Smooth skirt
    return np.fft.irfft(spec * mask, n=len(x))


def synth_sfx() -> None:
    rng = np.random.default_rng(2401)

    # 1. Tactile switch click (mirrors playMechanicalClick: triangle 680 -> 306 Hz, 35ms)
    t = np.arange(int(0.055 * SR)) / SR
    freq = 680.0 * np.exp(-t * 26.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    tri = 2.0 * np.abs(2.0 * ((phase / (2.0 * np.pi)) % 1.0) - 1.0) - 1.0
    env = np.exp(-t * 85.0)
    click = tri * env * 0.72
    write_wav(os.path.join(SFX_DIR, "sfx_click.wav"), np.vstack([click, click]))

    # 2. Rotary dial detent (mirrors playRotaryDialTick: 220Hz + 880Hz)
    t = np.arange(int(0.08 * SR)) / SR
    dial = (0.55 * np.sin(2 * np.pi * 220 * t) + 0.35 * np.sin(2 * np.pi * 880 * t)) * np.exp(-t * 58.0)
    write_wav(os.path.join(SFX_DIR, "sfx_dial.wav"), np.vstack([dial, dial]))

    # 3. Heavy washer door latch clunk
    t = np.arange(int(0.18 * SR)) / SR
    thud = np.sin(2 * np.pi * np.cumsum(160.0 * np.exp(-t * 22.0) + 48.0) / SR) * np.exp(-t * 24.0)
    clack = np.sin(2 * np.pi * 1120 * t) * np.exp(-t * 90.0) * 0.35
    noise = fft_bandpass(rng.standard_normal(len(t)), 500, 2200) * np.exp(-t * 48.0) * 0.4
    latch = np.tanh((thud * 0.85 + clack + noise) * 1.3) * 0.85
    write_wav(os.path.join(SFX_DIR, "sfx_latch.wav"), np.vstack([latch, latch]))

    # 4. Neo-Brutalist stamp / strike impact
    t = np.arange(int(0.24 * SR)) / SR
    sub = np.sin(2 * np.pi * np.cumsum(135.0 * np.exp(-t * 24.0) + 42.0) / SR) * np.exp(-t * 16.0)
    snap = fft_bandpass(rng.standard_normal(len(t)), 900, 4800) * np.exp(-t * 55.0) * 0.7
    stamp = np.tanh((sub * 0.9 + snap) * 1.4) * 0.9
    write_wav(os.path.join(SFX_DIR, "sfx_stamp.wav"), np.vstack([stamp, stamp]))

    # 5. Centrifuge Spin-Cycle Wipe whoosh (stereo pan sweep)
    t = np.arange(int(0.38 * SR)) / SR
    env = np.sin(np.pi * (t / t[-1])) ** 1.6
    raw = rng.standard_normal(len(t))
    whoosh_body = fft_bandpass(raw, 280, 2600) * env * 0.55
    tone = np.sin(2 * np.pi * np.cumsum(180 + 420 * np.sin(np.pi * t / t[-1])) / SR) * env * 0.14
    pan = np.linspace(0.35, 0.65, len(t))
    sig = whoosh_body + tone
    write_wav(os.path.join(SFX_DIR, "sfx_wipe.wav"), np.vstack([sig * (1 - pan + 0.35), sig * (pan + 0.35)]))

    # 6. Rising centrifuge turbine spin (1.8s)
    t = np.arange(int(1.8 * SR)) / SR
    ramp = (t / t[-1]) ** 1.3
    f_turb = 110.0 + 390.0 * ramp
    ph = 2 * np.pi * np.cumsum(f_turb) / SR
    hum = (0.45 * np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph))
    air = fft_bandpass(rng.standard_normal(len(t)), 400, 3200) * (0.15 + 0.35 * ramp)
    env = np.minimum(1.0, t / 0.12) * np.minimum(1.0, (t[-1] - t) / 0.18)
    spin = np.tanh((hum * 0.55 + air * 0.5) * env * 1.2) * 0.65
    write_wav(os.path.join(SFX_DIR, "sfx_spin.wav"), np.vstack([spin, spin]))

    # 7. Touch-Up brush hiss (mirrors playBrushHiss: bandpass ~2600Hz)
    t = np.arange(int(0.45 * SR)) / SR
    env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, (t[-1] - t) / 0.12)
    hiss = fft_bandpass(rng.standard_normal(len(t)), 1700, 4200) * env * 0.52
    write_wav(os.path.join(SFX_DIR, "sfx_brush.wav"), np.vstack([hiss, hiss]))

    # 8. 4-note laundromat completion chime (C5 -> E5 -> G5 -> C6)
    dur = 1.15
    t = np.arange(int(dur * SR)) / SR
    chime_l = np.zeros_like(t)
    chime_r = np.zeros_like(t)
    notes = [(0.00, 523.25), (0.09, 659.25), (0.18, 783.99), (0.28, 1046.50)]
    for idx, (st, hz) in enumerate(notes):
        m = t >= st
        dt = t[m] - st
        e = np.minimum(1.0, dt / 0.008) * np.exp(-dt * 4.8)
        bell = (0.65 * np.sin(2 * np.pi * hz * dt) + 0.25 * np.sin(2 * np.pi * hz * 2.0 * dt) * np.exp(-dt * 7.0) + 0.1 * np.sin(2 * np.pi * hz * 3.0 * dt) * np.exp(-dt * 12.0)) * e
        pan = 0.35 + 0.1 * idx
        chime_l[m] += bell * (1.0 - pan * 0.4) * 0.45
        chime_r[m] += bell * (0.6 + pan * 0.4) * 0.45
    write_wav(os.path.join(SFX_DIR, "sfx_chime.wav"), np.vstack([chime_l, chime_r]))

    # 9. Crisp chip pop
    t = np.arange(int(0.08 * SR)) / SR
    f_pop = 380.0 + 520.0 * np.exp(-t * 45.0)
    pop_s = np.sin(2 * np.pi * np.cumsum(f_pop) / SR) * np.exp(-t * 42.0) * 0.58
    write_wav(os.path.join(SFX_DIR, "sfx_pop.wav"), np.vstack([pop_s, pop_s]))

    # 10. Day/Night breaker toggle switch
    t = np.arange(int(0.14 * SR)) / SR
    s1 = np.sin(2 * np.pi * 920 * t) * np.exp(-t * 70.0) * 0.5
    s2 = np.zeros_like(t)
    m = t >= 0.032
    dt = t[m] - 0.032
    s2[m] = np.sin(2 * np.pi * 540 * dt) * np.exp(-dt * 45.0) * 0.65
    sw = s1 + s2
    write_wav(os.path.join(SFX_DIR, "sfx_switch.wav"), np.vstack([sw, sw]))


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synth_music_bed(total_sec: float, breakdown_range: tuple[float, float] | None, path: str) -> None:
    """
    120 BPM (0.50s/beat) uplifting Neo-Brutalist Swiss electro-lo-fi instrumental.
    0.0-2.5s: filtered hook intro + snare pickup; 2.5s: crisp downbeat drop!
    """
    rng = np.random.default_rng(7711)
    n = int(round(total_sec * SR))
    t = np.arange(n) / SR
    beat_sec = 0.50  # 120 BPM
    drop_sec = 2.50  # exact Hook -> Reveal drop!

    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    # Chord progression (2 bars per chord = 4.0s): Fmaj7 -> Em7 -> Dm7 -> G9sus4
    chords = [
        [53, 60, 64, 69, 72],  # Fmaj7
        [52, 59, 62, 67, 71],  # Em7
        [50, 57, 60, 65, 69],  # Dm7
        [55, 62, 65, 69, 74],  # G9sus4
    ]
    bass_roots = [41, 40, 38, 43]  # F2, E2, D2, G2

    # --- 1. Intro Rhodes swell + tension riser (0.0 -> 2.5s) ---
    intro_n = int(drop_sec * SR)
    ti = t[:intro_n]
    swell = np.zeros(intro_n)
    for note in chords[0]:
        hz = midi_to_hz(note)
        swell += np.sin(2 * np.pi * hz * ti) * 0.14 + np.sin(2 * np.pi * hz * 2 * ti) * 0.03
    swell *= np.minimum(1.0, ti / 0.25) * (0.45 + 0.55 * (ti / drop_sec))
    # Subtle riser whoosh into drop
    riser = fft_bandpass(rng.standard_normal(intro_n), 400, 3400) * ((ti / drop_sec) ** 2.6) * 0.28
    left[:intro_n] += swell * 0.65 + riser * 0.55
    right[:intro_n] += swell * 0.65 + riser * 0.55

    # Intro ticking pulses on 0.5, 1.0, 1.5, 2.0, 2.25s (snare fill)
    for pt, amp in [(0.5, 0.25), (1.0, 0.30), (1.5, 0.36), (2.0, 0.45), (2.25, 0.55)]:
        i0 = int(pt * SR)
        ln = min(int(0.14 * SR), n - i0)
        tt = np.arange(ln) / SR
        sn = (np.sin(2 * np.pi * 210 * tt) * np.exp(-tt * 34) * 0.45 + fft_bandpass(rng.standard_normal(ln), 1200, 6200) * np.exp(-tt * 42) * 0.6) * amp
        left[i0:i0 + ln] += sn
        right[i0:i0 + ln] += sn

    # --- 2. Main groove from 2.5s onward ---
    groove_beats = int(np.ceil((total_sec - drop_sec) / beat_sec))
    # Precompute sidechain envelope on every kick beat
    sidechain = np.ones(n, dtype=np.float64)

    for b in range(groove_beats):
        bt = drop_sec + b * beat_sec
        if bt >= total_sec - 0.15:
            break
        in_breakdown = breakdown_range is not None and (breakdown_range[0] <= bt < breakdown_range[1])
        bar = b // 4
        beat_in_bar = b % 4
        chord_idx = (bar // 2) % len(chords)

        # Kick on beats 0 and 2 (and syncopated 2.75 every 2nd bar) when not in breakdown
        kick_times = [bt] if (not in_breakdown and beat_in_bar in (0, 2)) else []
        if not in_breakdown and beat_in_bar == 2 and (bar % 2 == 1):
            kick_times.append(bt + 0.375)

        for kt in kick_times:
            i0 = int(kt * SR)
            ln = min(int(0.24 * SR), n - i0)
            if ln <= 0:
                continue
            tt = np.arange(ln) / SR
            f_k = 46.0 + 110.0 * np.exp(-tt * 34.0)
            kick = np.sin(2 * np.pi * np.cumsum(f_k) / SR) * np.exp(-tt * 12.5) * 0.56
            kick += np.sin(2 * np.pi * 1600 * tt) * np.exp(-tt * 140.0) * 0.08
            left[i0:i0 + ln] += kick
            right[i0:i0 + ln] += kick
            # Sidechain dip
            dip_ln = min(int(0.22 * SR), n - i0)
            sidechain[i0:i0 + dip_ln] = np.minimum(sidechain[i0:i0 + dip_ln], 0.45 + 0.55 * (np.arange(dip_ln) / dip_ln) ** 0.7)

        # Crisp clap/snare on beats 1 and 3
        if beat_in_bar in (1, 3):
            i0 = int(bt * SR)
            ln = min(int(0.18 * SR), n - i0)
            if ln > 0:
                tt = np.arange(ln) / SR
                amp = 0.24 if in_breakdown else 0.42
                body = np.sin(2 * np.pi * 195 * tt) * np.exp(-tt * 32.0) * 0.42
                crisp = fft_bandpass(rng.standard_normal(ln), 1300, 7200) * np.exp(-tt * 28.0) * 0.65
                sn = (body + crisp) * amp
                left[i0:i0 + ln] += sn * 0.96
                right[i0:i0 + ln] += sn * 1.04

        # Crisp 8th/16th hi-hats
        for sub, vel in [(0.0, 0.16), (0.25, 0.11), (0.375, 0.06)]:
            ht = bt + sub
            if ht >= total_sec - 0.1:
                continue
            i0 = int(ht * SR)
            ln = min(int(0.055 * SR), n - i0)
            if ln <= 0:
                continue
            tt = np.arange(ln) / SR
            amp = vel * (0.55 if in_breakdown else 1.0)
            hat = fft_bandpass(rng.standard_normal(ln), 6200, 14500) * np.exp(-tt * 78.0) * amp
            pan = 0.44 if sub == 0.25 else 0.56
            left[i0:i0 + ln] += hat * (1.2 - pan)
            right[i0:i0 + ln] += hat * (0.2 + pan)

        # Warm Rhodes electric piano chord stabs (beats 0 and syncopated 1.5)
        if beat_in_bar == 0 or beat_in_bar == 2:
            st_off = 0.0 if beat_in_bar == 0 else 0.25
            ct = bt + st_off
            i0 = int(ct * SR)
            dur_c = 1.15 if beat_in_bar == 0 else 0.72
            ln = min(int(dur_c * SR), n - i0)
            if ln > 0:
                tt = np.arange(ln) / SR
                env = np.minimum(1.0, tt / 0.014) * np.exp(-tt * 2.2)
                cl = np.zeros(ln)
                cr = np.zeros(ln)
                for idx, note in enumerate(chords[chord_idx]):
                    hz = midi_to_hz(note)
                    # Slight stereo chorus detune
                    w1 = np.sin(2 * np.pi * (hz * 0.9988) * tt) + 0.16 * np.sin(2 * np.pi * hz * 2 * tt) * np.exp(-tt * 4.0)
                    w2 = np.sin(2 * np.pi * (hz * 1.0012) * tt) + 0.16 * np.sin(2 * np.pi * hz * 2 * tt) * np.exp(-tt * 4.0)
                    gain = 0.105 * (0.85 if idx == 0 else 0.72)
                    cl += w1 * gain
                    cr += w2 * gain
                left[i0:i0 + ln] += cl * env * sidechain[i0:i0 + ln]
                right[i0:i0 + ln] += cr * env * sidechain[i0:i0 + ln]

        # Warm funky sub-bass on beats 0, 1.5, 2.5, 3.0
        bass_pat = [(0.0, 0, 0.44), (0.75, 12, 0.22), (1.25, 7, 0.24), (1.5, 0, 0.42)]
        if beat_in_bar == 0 and not in_breakdown:
            root = bass_roots[chord_idx]
            for off, semi, blen in bass_pat:
                bst = bt + off
                if bst >= total_sec - 0.2:
                    continue
                i0 = int(bst * SR)
                ln = min(int(blen * SR), n - i0)
                if ln <= 0:
                    continue
                tt = np.arange(ln) / SR
                hz = midi_to_hz(root + semi)
                env = np.minimum(1.0, tt / 0.01) * np.exp(-tt * 4.5)
                bass = (0.72 * np.sin(2 * np.pi * hz * tt) + 0.22 * np.sin(2 * np.pi * hz * 2 * tt) + 0.08 * np.sin(2 * np.pi * hz * 3 * tt)) * env * 0.34
                left[i0:i0 + ln] += bass * sidechain[i0:i0 + ln]
                right[i0:i0 + ln] += bass * sidechain[i0:i0 + ln]

        # Sparkly pentatonic synth pluck arpeggio during high-energy lifts (bars >= 8 or final lift)
        if not in_breakdown and (bar >= 8 or bt >= total_sec - 10.0):
            arp_notes = chords[chord_idx][1:]
            for k in range(2):
                at = bt + k * 0.25
                if at >= total_sec - 0.15:
                    continue
                i0 = int(at * SR)
                ln = min(int(0.24 * SR), n - i0)
                if ln <= 0:
                    continue
                tt = np.arange(ln) / SR
                hz = midi_to_hz(arp_notes[(b * 2 + k) % len(arp_notes)] + 12)
                env = np.minimum(1.0, tt / 0.006) * np.exp(-tt * 11.5)
                plk = (np.sin(2 * np.pi * hz * tt) + 0.22 * np.sin(2 * np.pi * hz * 2 * tt)) * env * 0.095
                pan = 0.28 if ((b * 2 + k) % 2 == 0) else 0.72
                left[i0:i0 + ln] += plk * (1.2 - pan)
                right[i0:i0 + ln] += plk * (0.2 + pan)

    # Crash shimmer right on the 2.5s drop!
    i0 = int(drop_sec * SR)
    ln = min(int(1.2 * SR), n - i0)
    tt = np.arange(ln) / SR
    crash = fft_bandpass(rng.standard_normal(ln), 3200, 12500) * np.exp(-tt * 3.8) * 0.24
    left[i0:i0 + ln] += crash
    right[i0:i0 + ln] += crash

    # Warm master soft-clip + fade in/out
    left = np.tanh(left * 1.12) * 0.76
    right = np.tanh(right * 1.12) * 0.76
    fade_in = np.minimum(1.0, t / 0.18)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 2.0))
    env_master = fade_in * fade_out
    write_wav(path, np.vstack([left * env_master, right * env_master]))


if __name__ == "__main__":
    synth_sfx()
    # Master 16:9 (52.0s) with calm breakdown during PDF Spin (26.5s - 31.0s)
    synth_music_bed(52.0, (26.5, 31.0), os.path.join(PUBLIC, "promo_master.wav"))
    # Cutdown 9:16 (28.0s) continuous upbeat energy
    synth_music_bed(28.0, None, os.path.join(PUBLIC, "promo_cut.wav"))
    print("Generated SFX + promo_master.wav (52.0s) + promo_cut.wav (28.0s)")
