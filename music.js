/**
 * Music Controller:
 * 1. Plays custom local MP3 via HTML5 <audio> if configured (works seamlessly on iPhone, Android & Desktop without fullscreen video)
 * 2. On Desktop & Android: plays official YouTube audio (music.youtubeId) from music.startSeconds
 * 3. On iPhone/iPad (where Safari/Zalo/Messenger WKWebView forces YouTube iframes into fullscreen video)
 *    or when YouTube is unavailable: plays a lush, warm 6/8 Piano & Strings ballad with soft hall reverb.
 */
(function (global) {
  "use strict";

  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // Warm G-Major 6/8 cinematic piano & strings progression (gentle, uplifting, dreamlike)
  const N = {
    C2: 65.41, D2: 73.42, E2: 82.41, G2: 98.00, A2: 110.00, B2: 123.47,
    C3: 130.81, D3: 146.83, E3: 164.81, Fs3: 185.00, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99
  };

  // 8-bar 6/8 dreamy ballad (6 eighth-notes per bar)
  const BALLAD = [
    { bass: N.G2, pad: [N.G3, N.B3, N.D4], arp: [N.G3, N.D4, N.G4, N.B4, N.G4, N.D4], mel: [N.B4, 0, 0, N.D5, 0, N.B4] },
    { bass: N.D2, pad: [N.Fs3, N.A3, N.D4], arp: [N.D3, N.A3, N.D4, N.Fs4, N.D4, N.A3], mel: [N.A4, 0, 0, N.D5, 0, N.A4] },
    { bass: N.E2, pad: [N.G3, N.B3, N.E4], arp: [N.E3, N.B3, N.E4, N.G4, N.E4, N.B3], mel: [N.G4, 0, N.A4, N.B4, 0, N.G4] },
    { bass: N.C2, pad: [N.G3, N.C4, N.E4], arp: [N.C3, N.G3, N.C4, N.E4, N.C4, N.G3], mel: [N.E5, 0, 0, N.D5, 0, N.C5] },
    { bass: N.G2, pad: [N.G3, N.B3, N.D4], arp: [N.G3, N.D4, N.G4, N.B4, N.G4, N.D4], mel: [N.B4, 0, N.C5, N.D5, 0, N.G5] },
    { bass: N.D2, pad: [N.Fs3, N.A3, N.D4], arp: [N.D3, N.A3, N.D4, N.Fs4, N.D4, N.A3], mel: [N.Fs5, 0, 0, N.D5, 0, N.A4] },
    { bass: N.C2, pad: [N.G3, N.C4, N.E4], arp: [N.C3, N.G3, N.C4, N.E4, N.G4, N.E4], mel: [N.E5, 0, N.D5, N.C5, 0, N.B4] },
    { bass: N.D2, pad: [N.G3, N.A3, N.D4], arp: [N.D3, N.A3, N.D4, N.Fs4, N.A4, N.D4], mel: [N.A4, 0, 0, N.B4, 0, N.A4] }
  ];

  function createSynthFallback() {
    let ctx = null;
    let master = null;
    let timer = null;
    let step = 0;
    let playing = false;

    function createReverb(audioCtx, seconds, decay) {
      const rate = audioCtx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buf = audioCtx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      const conv = audioCtx.createConvolver();
      conv.buffer = buf;
      return conv;
    }

    function init() {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();

      master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      const dry = ctx.createGain();
      dry.gain.value = 0.58;

      const wet = ctx.createGain();
      wet.gain.value = 0.5;

      const reverb = createReverb(ctx, 2.6, 2.5);
      master.connect(dry);
      dry.connect(ctx.destination);
      master.connect(reverb);
      reverb.connect(wet);
      wet.connect(ctx.destination);
    }

    function playPiano(freq, t, dur, vel) {
      if (!freq || !ctx || !master) return;
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(Math.min(freq * 4.5, 2800), t);
      f.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.3, 380), t + dur);

      const o1 = ctx.createOscillator();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(freq, t);

      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 2, t);
      const o2g = ctx.createGain();
      o2g.gain.value = 0.14;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.02);
      g.gain.exponentialRampToValueAtTime(vel * 0.35, t + dur * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      o1.connect(f);
      o2.connect(o2g);
      o2g.connect(f);
      f.connect(g);
      g.connect(master);

      o1.start(t);
      o2.start(t);
      o1.stop(t + dur + 0.06);
      o2.stop(t + dur + 0.06);
    }

    function playStrings(freqs, t, dur) {
      if (!ctx || !master) return;
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 900;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.026, t + 0.75);
      g.gain.setValueAtTime(0.024, t + dur - 0.75);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      f.connect(g);
      g.connect(master);

      freqs.forEach((hz) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(hz, t);
        o.connect(f);
        o.start(t);
        o.stop(t + dur + 0.08);
      });
    }

    function tick() {
      if (!playing || !ctx) return;
      const bar = BALLAD[Math.floor(step / 6) % BALLAD.length];
      const sub = step % 6;
      const now = ctx.currentTime + 0.04;
      const eighth = 0.42;

      if (sub === 0) {
        playPiano(bar.bass, now, eighth * 5.8, 0.13);
        playStrings(bar.pad, now, eighth * 6.2);
      }
      playPiano(bar.arp[sub], now, eighth * 2.4, sub === 0 || sub === 3 ? 0.095 : 0.065);
      if (bar.mel[sub]) {
        playPiano(bar.mel[sub], now, eighth * 3.1, 0.125);
      }
      step++;
    }

    return {
      async start() {
        if (playing) return true;
        init();
        if (!ctx) return false;
        if (ctx.state === "suspended") await ctx.resume();
        playing = true;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.8);
        tick();
        timer = setInterval(tick, 420);
        return true;
      },
      stop() {
        if (!playing) return;
        playing = false;
        if (timer) { clearInterval(timer); timer = null; }
        if (ctx && master) {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
          master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
        }
      },
      isPlaying: () => playing
    };
  }

  function createMusicPlayer(musicConfig, onStateChange) {
    const cfg = musicConfig || {};
    const customUrl = (cfg.customAudioUrl || "").trim();
    const youtubeId = (cfg.youtubeId || "").trim();
    const startSeconds = Math.max(0, Number(cfg.startSeconds) || 0);
    const synth = createSynthFallback();

    // Never use YouTube iframe on iOS (Zalo/Messenger/Safari WKWebView forces video player fullscreen)
    let mode = customUrl ? "audio" : (youtubeId && !isIOS ? "youtube" : "synth");
    let audio = null;
    let ytPlayer = null;
    let ytReady = false;
    let ytConfirmedPlaying = false;
    let ytFailed = false;
    let wantPlay = false;
    let playing = false;
    let fallbackTimer = null;

    function notify(state) {
      playing = state;
      if (typeof onStateChange === "function") onStateChange(playing, mode);
    }

    if (mode === "audio") {
      audio = new Audio(customUrl);
      audio.loop = true;
      audio.volume = 0.6;
      audio.setAttribute("playsinline", "");
      audio.addEventListener("error", () => {
        mode = youtubeId && !isIOS ? "youtube" : "synth";
        if (wantPlay) start();
      });
    }

    function switchToSynthFallback() {
      if (mode === "synth") return;
      clearTimeout(fallbackTimer);
      ytFailed = true;
      mode = "synth";
      if (wantPlay) {
        synth.start().then((ok) => notify(ok));
      }
    }

    function initYouTube() {
      if (!youtubeId || mode !== "youtube") return;

      const host = document.createElement("div");
      host.id = "ytMusicHost";
      host.style.cssText =
        "position:fixed;width:2px;height:2px;bottom:0;left:0;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;";
      const inner = document.createElement("div");
      inner.id = "ytMusicFrame";
      host.appendChild(inner);
      document.body.appendChild(host);

      const mountPlayer = () => {
        if (!window.YT || !window.YT.Player || ytPlayer) return;
        const playerVars = {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          playlist: youtubeId,
          rel: 0,
          start: startSeconds
        };
        if (location.protocol === "http:" || location.protocol === "https:") {
          playerVars.origin = location.origin;
        }
        ytPlayer = new window.YT.Player("ytMusicFrame", {
          width: "200",
          height: "200",
          videoId: youtubeId,
          playerVars,
          events: {
            onReady: (e) => {
              ytReady = true;
              try { e.target.setVolume(65); } catch (_) {}
              if (wantPlay && mode === "youtube") {
                try {
                  e.target.unMute();
                  if (startSeconds > 0) e.target.seekTo(startSeconds, true);
                  e.target.playVideo();
                } catch (_) {
                  switchToSynthFallback();
                }
              }
            },
            onStateChange: (e) => {
              if (mode !== "youtube") return;
              if (e.data === window.YT.PlayerState.PLAYING) {
                ytConfirmedPlaying = true;
                clearTimeout(fallbackTimer);
                notify(true);
              } else if (e.data === window.YT.PlayerState.BUFFERING) {
                ytConfirmedPlaying = true;
              } else if (e.data === window.YT.PlayerState.PAUSED) {
                notify(false);
              } else if (e.data === window.YT.PlayerState.ENDED) {
                try {
                  if (startSeconds > 0) e.target.seekTo(startSeconds, true);
                  e.target.playVideo();
                } catch (_) {}
              }
            },
            onError: () => {
              switchToSynthFallback();
            }
          }
        });
      };

      if (window.YT && window.YT.Player) {
        mountPlayer();
      } else {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prev === "function") prev();
          mountPlayer();
        };
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        tag.onerror = () => switchToSynthFallback();
        document.head.appendChild(tag);
      }
    }

    initYouTube();

    async function start() {
      wantPlay = true;

      if (mode === "audio" && audio) {
        try {
          await audio.play();
          notify(true);
          return true;
        } catch (_) {
          notify(false);
          return false;
        }
      }

      if (mode === "youtube" && !ytFailed) {
        ytConfirmedPlaying = false;
        clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(() => {
          if (wantPlay && !ytConfirmedPlaying && mode === "youtube") {
            switchToSynthFallback();
          }
        }, 4500);

        if (ytReady && ytPlayer) {
          try {
            ytPlayer.unMute();
            ytPlayer.setVolume(65);
            if (startSeconds > 0 && ytPlayer.getCurrentTime && ytPlayer.getCurrentTime() < startSeconds) {
              ytPlayer.seekTo(startSeconds, true);
            }
            ytPlayer.playVideo();
            notify(true);
            return true;
          } catch (_) {
            switchToSynthFallback();
            return true;
          }
        }
        notify(true);
        return true;
      }

      const ok = await synth.start();
      notify(ok);
      return ok;
    }

    function stop() {
      wantPlay = false;
      clearTimeout(fallbackTimer);

      if (mode === "audio" && audio) {
        audio.pause();
      } else if (mode === "youtube" && ytPlayer && ytReady) {
        try { ytPlayer.pauseVideo(); } catch (_) {}
      } else {
        synth.stop();
      }
      notify(false);
    }

    return {
      start,
      stop,
      toggle: async () => {
        if (playing) {
          stop();
          return false;
        }
        return await start();
      },
      isPlaying: () => playing,
      getMode: () => mode
    };
  }

  global.GraduationMusic = {
    create: createMusicPlayer
  };
})(window);
