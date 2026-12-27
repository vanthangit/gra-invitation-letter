/**
 * Music Controller:
 * - On iPhone/iPad (and whenever customAudioUrl is set): uses native HTML5 <audio>
 *   playing synchronously on tap — plays cleanly even with iPhone Silent Switch ON
 *   and NEVER opens a fullscreen video player in Safari/Zalo/Messenger.
 * - On Desktop & Android (when no customAudioUrl is set): plays the official YouTube audio
 *   from music.startSeconds, falling back seamlessly to assets/piano-ballad.m4a if unavailable.
 */
(function (global) {
  "use strict";

  const FALLBACK_AUDIO = "assets/piano-ballad.m4a";

  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function createMusicPlayer(musicConfig, onStateChange) {
    const cfg = musicConfig || {};
    const customUrl = (cfg.customAudioUrl || "").trim();
    const customStart = Math.max(0, Number(cfg.customAudioStartSeconds) || 0);
    const youtubeId = (cfg.youtubeId || "").trim();
    const startSeconds = Math.max(0, Number(cfg.startSeconds) || 0);

    // Use native <audio> on iOS (never YouTube video iframe) or whenever a custom MP3/M4A is set
    let mode = customUrl ? "audio" : (youtubeId && !isIOS ? "youtube" : "ballad");
    let ytPlayer = null;
    let ytReady = false;
    let ytConfirmedPlaying = false;
    let ytFailed = false;
    let wantPlay = false;
    let playing = false;
    let fallbackTimer = null;

    // Grab the pre-mounted <audio> element from DOM (best reliability on iOS Safari / Zalo / Messenger)
    const audio = document.getElementById("bgAudio") || new Audio();
    audio.loop = true;
    audio.volume = 0.75;
    audio.setAttribute("playsinline", "");
    audio.setAttribute("webkit-playsinline", "");

    const targetSrc = customUrl || FALLBACK_AUDIO;
    if (!audio.getAttribute("src") || customUrl) {
      audio.src = targetSrc;
      try { audio.load(); } catch (_) {}
    }

    function notify(state) {
      playing = state;
      if (typeof onStateChange === "function") onStateChange(playing, mode);
    }

    audio.addEventListener("playing", () => {
      if (mode !== "youtube") notify(true);
    });
    audio.addEventListener("pause", () => {
      if (mode !== "youtube") notify(false);
    });
    audio.addEventListener("error", () => {
      if (mode === "audio" && audio.src !== FALLBACK_AUDIO) {
        mode = "ballad";
        audio.src = FALLBACK_AUDIO;
        try { audio.load(); } catch (_) {}
        if (wantPlay) playNativeAudio();
      }
    });

    function playNativeAudio() {
      try {
        if (mode === "audio" && customStart > 0 && audio.currentTime < customStart) {
          try { audio.currentTime = customStart; } catch (_) {}
        }
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (mode === "audio" && customStart > 0 && audio.currentTime < customStart) {
              try { audio.currentTime = customStart; } catch (_) {}
            }
            notify(true);
          }).catch(() => notify(false));
        } else {
          notify(true);
        }
        return true;
      } catch (_) {
        notify(false);
        return false;
      }
    }

    function switchToBalladFallback() {
      if (mode !== "youtube") return;
      clearTimeout(fallbackTimer);
      ytFailed = true;
      mode = "ballad";
      if (wantPlay) playNativeAudio();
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
                  switchToBalladFallback();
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
              switchToBalladFallback();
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
        tag.onerror = () => switchToBalladFallback();
        document.head.appendChild(tag);
      }
    }

    initYouTube();

    // Synchronous entry point so iOS Safari/Zalo/Messenger honors the user tap gesture
    function start() {
      wantPlay = true;

      if (mode !== "youtube") {
        return playNativeAudio();
      }

      if (!ytFailed) {
        ytConfirmedPlaying = false;
        clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(() => {
          if (wantPlay && !ytConfirmedPlaying && mode === "youtube") {
            switchToBalladFallback();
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
            switchToBalladFallback();
            return true;
          }
        }
        notify(true);
        return true;
      }

      return playNativeAudio();
    }

    function stop() {
      wantPlay = false;
      clearTimeout(fallbackTimer);

      if (mode === "youtube" && ytPlayer && ytReady) {
        try { ytPlayer.pauseVideo(); } catch (_) {}
      } else {
        try { audio.pause(); } catch (_) {}
      }
      notify(false);
    }

    return {
      start,
      stop,
      toggle: () => {
        if (playing) {
          stop();
          return false;
        }
        return start();
      },
      isPlaying: () => playing,
      getMode: () => mode
    };
  }

  global.GraduationMusic = {
    create: createMusicPlayer
  };
})(window);
