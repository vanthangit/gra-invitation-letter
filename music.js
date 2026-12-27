/**
 * Gentle Ambient Graduation Piano & Warm Strings Synthesizer (Web Audio API)
 * Plays a tender D-Major graduation progression with soft hall reverb.
 * Also supports playing a custom MP3 file if configured in config.js.
 */
(function (global) {
  "use strict";

  // Note frequencies (Hz) in D Major (warm, nostalgic, luminous)
  const NOTE = {
    D2: 73.42, E2: 82.41, Fs2: 92.50, G2: 98.00, A2: 110.00, B2: 123.47,
    Cs3: 138.59, D3: 146.83, E3: 164.81, Fs3: 185.00, G3: 196.00, A3: 220.00, B3: 246.94,
    Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
    Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.00
  };

  // 8-bar Canon-inspired graduation progression (each bar = 4 beats @ ~66 BPM)
  const PROGRESSION = [
    { bass: NOTE.D3, pad: [NOTE.D4, NOTE.Fs4, NOTE.A4], arp: [NOTE.D4, NOTE.A4, NOTE.Fs5, NOTE.A4, NOTE.D5, NOTE.A4, NOTE.Fs4, NOTE.A4] },
    { bass: NOTE.A2, pad: [NOTE.Cs4, NOTE.E4, NOTE.A4], arp: [NOTE.E4, NOTE.A4, NOTE.E5, NOTE.Cs5, NOTE.A4, NOTE.E4, NOTE.Cs5, NOTE.E5] },
    { bass: NOTE.B2, pad: [NOTE.D4, NOTE.Fs4, NOTE.B4], arp: [NOTE.Fs4, NOTE.B4, NOTE.D5, NOTE.B4, NOTE.Fs5, NOTE.D5, NOTE.B4, NOTE.Fs4] },
    { bass: NOTE.Fs2, pad: [NOTE.Cs4, NOTE.Fs4, NOTE.A4], arp: [NOTE.Fs4, NOTE.A4, NOTE.Cs5, NOTE.A4, NOTE.Fs4, NOTE.Cs5, NOTE.A4, NOTE.Fs4] },
    { bass: NOTE.G2, pad: [NOTE.D4, NOTE.G4, NOTE.B4], arp: [NOTE.G4, NOTE.B4, NOTE.D5, NOTE.B4, NOTE.G5, NOTE.D5, NOTE.B4, NOTE.G4] },
    { bass: NOTE.D3, pad: [NOTE.D4, NOTE.Fs4, NOTE.A4], arp: [NOTE.Fs4, NOTE.A4, NOTE.D5, NOTE.A4, NOTE.Fs5, NOTE.D5, NOTE.A4, NOTE.Fs4] },
    { bass: NOTE.G2, pad: [NOTE.D4, NOTE.G4, NOTE.B4], arp: [NOTE.G4, NOTE.B4, NOTE.D5, NOTE.G5, NOTE.Fs5, NOTE.E5, NOTE.D5, NOTE.B4] },
    { bass: NOTE.A2, pad: [NOTE.E4, NOTE.A4, NOTE.Cs5], arp: [NOTE.E4, NOTE.A4, NOTE.Cs5, NOTE.E5, NOTE.A4, NOTE.Cs5, NOTE.E5, NOTE.A5] }
  ];

  function createMusicPlayer(customUrl) {
    let isPlaying = false;
    let ctx = null;
    let masterGain = null;
    let reverbNode = null;
    let timerId = null;
    let stepIndex = 0;
    let customAudio = null;

    if (customUrl && customUrl.trim()) {
      customAudio = new Audio(customUrl.trim());
      customAudio.loop = true;
      customAudio.volume = 0.45;
    }

    function createImpulseResponse(audioCtx, duration, decay) {
      const rate = audioCtx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = audioCtx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
      }
      return impulse;
    }

    function ensureAudioContext() {
      if (ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.62;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.48;

      reverbNode = ctx.createConvolver();
      reverbNode.buffer = createImpulseResponse(ctx, 2.8, 2.6);

      masterGain.connect(dryGain);
      dryGain.connect(ctx.destination);

      masterGain.connect(reverbNode);
      reverbNode.connect(wetGain);
      wetGain.connect(ctx.destination);
    }

    function playPianoNote(freq, startTime, duration, velocity) {
      if (!ctx || !masterGain) return;
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(freq * 4.2, 2600), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 420), startTime + duration);

      // Warm fundamental + gentle harmonic shimmer
      const osc1 = ctx.createOscillator();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);

      const osc2 = ctx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.16;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(velocity, startTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(velocity * 0.35, startTime + duration * 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.08);
      osc2.stop(startTime + duration + 0.08);
    }

    function playStringPad(freqs, startTime, duration) {
      if (!ctx || !masterGain) return;
      const padGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 980;

      padGain.gain.setValueAtTime(0.0001, startTime);
      padGain.gain.linearRampToValueAtTime(0.032, startTime + 0.9);
      padGain.gain.setValueAtTime(0.028, startTime + duration - 0.9);
      padGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      filter.connect(padGain);
      padGain.connect(masterGain);

      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, startTime);
        osc.connect(filter);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.1);
      });
    }

    function scheduleTick() {
      if (!isPlaying || !ctx) return;
      const barIdx = Math.floor(stepIndex / 8) % PROGRESSION.length;
      const subIdx = stepIndex % 8;
      const bar = PROGRESSION[barIdx];
      const now = ctx.currentTime + 0.04;
      const eighthSec = 0.48; // ~62.5 BPM calm emotional pace

      if (subIdx === 0) {
        playPianoNote(bar.bass, now, eighthSec * 7.5, 0.13);
        playStringPad(bar.pad, now, eighthSec * 8.2);
      }

      const melodyNote = bar.arp[subIdx];
      const vel = subIdx === 0 || subIdx === 2 || subIdx === 4 ? 0.11 : 0.075;
      playPianoNote(melodyNote, now, eighthSec * 2.8, vel);

      stepIndex++;
    }

    async function start() {
      if (isPlaying) return true;
      if (customAudio) {
        try {
          await customAudio.play();
          isPlaying = true;
          return true;
        } catch (_) {
          return false;
        }
      }

      ensureAudioContext();
      if (!ctx) return false;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      isPlaying = true;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 0.8);

      scheduleTick();
      timerId = setInterval(scheduleTick, 480);
      return true;
    }

    function stop() {
      if (!isPlaying) return;
      isPlaying = false;

      if (customAudio) {
        customAudio.pause();
        return;
      }

      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      }
    }

    return {
      toggle: async () => {
        if (isPlaying) {
          stop();
          return false;
        }
        return await start();
      },
      start: start,
      stop: stop,
      isPlaying: () => isPlaying
    };
  }

  global.GraduationMusic = {
    create: createMusicPlayer
  };
})(window);
