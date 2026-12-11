import { useEffect, useState } from 'react';

const FIRST_FRAME = 2;
const READY_TO_PLAY = 3;
const START_GRACE_MS = 5500;

export function useHeroVideos(stageRef, mainRef, outputRef, pageReady) {
  const [loading, setLoading] = useState([true, true]);

  useEffect(() => {
    const stage = stageRef.current;
    const main = mainRef.current;
    const output = outputRef.current;
    if (!pageReady || !stage || !main || !output) return;

    const panels = [main, output].map(video => ({
      video, pending: null, blocked: false, failed: false,
    }));
    let inView = false;
    let requested = false;
    let startGraceElapsed = false;
    let graceTimer;
    let lastSync = 0;
    let lastMainTime = 0;

    function finishLoading(panel) {
      const index = panels.indexOf(panel);
      setLoading(current => current[index] ? current.map((value, i) => i === index ? false : value) : current);
    }

    function showPoster(panel) {
      panel.video.pause();
      panel.video.removeAttribute('src');
      panel.video.load();
      finishLoading(panel);
    }

    function fail(panel) {
      panel.failed = true;
      panel.pending = null;
      showPoster(panel);
      updatePlayback();
    }

    function play(panel) {
      const { video } = panel;
      if (panel.pending || !video.paused || video.readyState < FIRST_FRAME) return;

      const attempt = video.play();
      panel.pending = attempt;
      attempt.then(() => {
        if (panel.pending !== attempt) return;
        panel.pending = null;
        finishLoading(panel);
      }, error => {
        if (panel.pending !== attempt) return;
        panel.pending = null;
        if (error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          panel.blocked = true;
          finishLoading(panel);
          updatePlayback();
        } else {
          fail(panel);
        }
      });
    }

    function alignOutput() {
      if (panels.some(panel => panel.failed || panel.blocked)) return;
      if (main.readyState < FIRST_FRAME || output.readyState < FIRST_FRAME || output.seeking) return;
      const time = main.currentTime;
      if (time < output.duration && Math.abs(output.currentTime - time) > 0.14) {
        output.currentTime = time;
      }
    }

    function updatePlayback() {
      if (!requested || !inView || document.hidden) {
        for (const panel of panels) {
          panel.pending = null;
          if (!panel.video.paused) panel.video.pause();
        }
        return;
      }

      const available = panels.filter(panel => !panel.failed && !panel.blocked);
      if (!startGraceElapsed && available.some(panel => panel.video.readyState < READY_TO_PLAY)) return;
      if (main.paused || output.paused) alignOutput();
      available.forEach(play);
    }

    function trackDrift() {
      if (main.paused || output.paused || !inView || document.hidden) return;
      const now = performance.now();
      const looped = main.currentTime + 1.5 < lastMainTime;
      lastMainTime = main.currentTime;
      if (!looped && now - lastSync < 900) return;
      lastSync = now;
      if (looped || main.currentTime > 0.35) alignOutput();
    }

    function loadVideos() {
      if (requested) return;
      requested = true;
      for (const { video } of panels) {
        video.src = video.dataset.src;
      }
      graceTimer = setTimeout(() => {
        startGraceElapsed = true;
        // Leave the poster visible on stalled connections while the browser continues loading.
        panels.forEach(finishLoading);
        updatePlayback();
      }, START_GRACE_MS);
    }

    function retryBlocked() {
      for (const panel of panels) panel.blocked = false;
      updatePlayback();
    }

    const removeMediaListeners = panels.map(panel => {
      const { video } = panel;
      const onError = () => fail(panel);
      video.addEventListener('canplay', updatePlayback);
      video.addEventListener('loadeddata', updatePlayback);
      video.addEventListener('error', onError);
      return () => {
        video.removeEventListener('canplay', updatePlayback);
        video.removeEventListener('loadeddata', updatePlayback);
        video.removeEventListener('error', onError);
      };
    });

    let preloadObserver;
    let viewObserver;
    if (typeof IntersectionObserver === 'undefined') {
      inView = true;
      loadVideos();
    } else {
      preloadObserver = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        loadVideos();
        preloadObserver.disconnect();
      }, { rootMargin: '240px 0px' });
      preloadObserver.observe(stage);
      viewObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        updatePlayback();
      }, { rootMargin: '20px 0px' });
      viewObserver.observe(stage);
    }

    main.addEventListener('timeupdate', trackDrift);
    stage.addEventListener('click', retryBlocked);
    document.addEventListener('visibilitychange', updatePlayback);

    return () => {
      clearTimeout(graceTimer);
      preloadObserver?.disconnect();
      viewObserver?.disconnect();
      for (const removeListener of removeMediaListeners) removeListener();
      main.removeEventListener('timeupdate', trackDrift);
      stage.removeEventListener('click', retryBlocked);
      document.removeEventListener('visibilitychange', updatePlayback);
      for (const panel of panels) {
        panel.pending = null;
        panel.video.pause();
      }
    };
  }, [pageReady, stageRef, mainRef, outputRef]);

  return loading;
}
