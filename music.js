/**
 * Native HTML5 <audio> player — works consistently across iPhone (Safari, Zalo,
 * Messenger even in Silent Mode without fullscreen video), Android, and Desktop.
 * Starts cleanly at music.startSeconds (chorus) and loops from there.
 */
(function (global) {
  "use strict";

  function createMusicPlayer(musicConfig, onStateChange) {
    const cfg = musicConfig || {};
    const src = (cfg.src || "assets/a-million-dreams.mp3").trim();
    const startSeconds = Math.max(0, Number(cfg.startSeconds) || 0);

    const audio = document.getElementById("bgAudio") || new Audio();
    audio.volume = 0.72;
    audio.setAttribute("playsinline", "");
    audio.setAttribute("webkit-playsinline", "");

    if (audio.getAttribute("src") !== src) {
      audio.src = src;
      try { audio.load(); } catch (_) {}
    }

    let playing = false;
    let initialSeekDone = startSeconds <= 0;

    function notify(state) {
      playing = state;
      if (typeof onStateChange === "function") onStateChange(playing);
    }

    function seekToChorus() {
      if (initialSeekDone || startSeconds <= 0) return;
      try {
        if (audio.readyState >= 1) {
          audio.currentTime = startSeconds;
          initialSeekDone = true;
        }
      } catch (_) {}
    }

    audio.addEventListener("loadedmetadata", seekToChorus);
    audio.addEventListener("playing", () => {
      if (!initialSeekDone) seekToChorus();
      notify(true);
    });
    audio.addEventListener("pause", () => notify(false));
    audio.addEventListener("ended", () => {
      try {
        audio.currentTime = startSeconds;
        audio.play();
      } catch (_) {}
    });

    function start() {
      seekToChorus();
      try {
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (!initialSeekDone) seekToChorus();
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

    function stop() {
      try { audio.pause(); } catch (_) {}
      notify(false);
    }

    return {
      start,
      stop,
      toggle: () => (playing ? (stop(), false) : start()),
      isPlaying: () => playing
    };
  }

  global.GraduationMusic = {
    create: createMusicPlayer
  };
})(window);
