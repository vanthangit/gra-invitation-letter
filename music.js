/**
 * Music Controller:
 * 1. Plays custom local MP3 if configured in config.js (music.customAudioUrl)
 * 2. Otherwise plays the official Vietnamese graduation song via YouTube IFrame API (music.youtubeId)
 * 3. Automatically falls back to a warm built-in piano synthesizer if YouTube is unavailable/blocked
 */
(function (global) {
  "use strict";

  // Built-in gentle piano fallback (D Major)
  const NOTE = {
    Fs2: 92.5, G2: 98.0, A2: 110.0, B2: 123.47, D3: 146.83,
    Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
    Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99
  };

  const PROG = [
    { bass: NOTE.D3, arp: [NOTE.D4, NOTE.A4, NOTE.Fs5, NOTE.A4, NOTE.D5, NOTE.A4, NOTE.Fs4, NOTE.A4] },
    { bass: NOTE.A2, arp: [NOTE.E4, NOTE.A4, NOTE.E5, NOTE.Cs5, NOTE.A4, NOTE.E4, NOTE.Cs5, NOTE.E5] },
    { bass: NOTE.B2, arp: [NOTE.Fs4, NOTE.B4, NOTE.D5, NOTE.B4, NOTE.Fs5, NOTE.D5, NOTE.B4, NOTE.Fs4] },
    { bass: NOTE.Fs2, arp: [NOTE.Fs4, NOTE.A4, NOTE.Cs5, NOTE.A4, NOTE.Fs4, NOTE.Cs5, NOTE.A4, NOTE.Fs4] },
    { bass: NOTE.G2, arp: [NOTE.G4, NOTE.B4, NOTE.D5, NOTE.B4, NOTE.G5, NOTE.D5, NOTE.B4, NOTE.G4] },
    { bass: NOTE.D3, arp: [NOTE.Fs4, NOTE.A4, NOTE.D5, NOTE.A4, NOTE.Fs5, NOTE.D5, NOTE.A4, NOTE.Fs4] },
    { bass: NOTE.G2, arp: [NOTE.G4, NOTE.B4, NOTE.D5, NOTE.G5, NOTE.Fs5, NOTE.E5, NOTE.D5, NOTE.B4] },
    { bass: NOTE.A2, arp: [NOTE.E4, NOTE.A4, NOTE.Cs5, NOTE.E5, NOTE.A4, NOTE.Cs5, NOTE.E5, NOTE.A4] }
  ];

  function createSynthFallback() {
    let ctx = null;
    let master = null;
    let timer = null;
    let step = 0;
    let playing = false;

    function init() {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);
    }

    function note(freq, t, dur, vel) {
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(Math.min(freq * 4, 2400), t);
      f.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 420), t + dur);

      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      o.connect(f);
      f.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    }

    function tick() {
      if (!playing || !ctx) return;
      const bar = PROG[Math.floor(step / 8) % PROG.length];
      const sub = step % 8;
      const now = ctx.currentTime + 0.04;
      if (sub === 0) note(bar.bass, now, 3.6, 0.14);
      note(bar.arp[sub], now, 1.35, sub % 2 === 0 ? 0.11 : 0.075);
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
        master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 0.7);
        tick();
        timer = setInterval(tick, 480);
        return true;
      },
      stop() {
        if (!playing) return;
        playing = false;
        if (timer) { clearInterval(timer); timer = null; }
        if (ctx && master) {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
          master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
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

    let mode = customUrl ? "audio" : (youtubeId ? "youtube" : "synth");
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
      if (typeof onStateChange === "function") onStateChange(playing);
    }

    if (mode === "audio") {
      audio = new Audio(customUrl);
      audio.loop = true;
      audio.volume = 0.55;
      audio.addEventListener("error", () => {
        mode = youtubeId ? "youtube" : "synth";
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
        // If YouTube doesn't start within 4.5s (offline/blocked/iOS restriction), smoothly fall back to built-in piano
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
        // YT API still loading — onReady will start immediately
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
      isPlaying: () => playing
    };
  }

  global.GraduationMusic = {
    create: createMusicPlayer
  };
})(window);
