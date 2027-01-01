// Studio-Intro vor jedem Spiel. playIntro() ist fertig, sobald das Video durch ist.
// Fehlt es oder hängt es, geht es trotzdem weiter: Das Intro darf nie ein Spiel versperren.
{
  const START_LIMIT_MS = 4000;
  const TOTAL_LIMIT_MS = 9000;
  const layer = document.createElement('div');
  layer.className = 'intro-film';
  layer.hidden = true;
  const video = document.createElement('video');
  video.src = new URL('intro.mp4', document.currentScript.src).href;
  video.preload = 'auto';
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.setAttribute('aria-label', 'Birdie Games');
  layer.append(video);
  document.body.append(layer);
  let finish = null;

  window.stopIntro = () => {
    finish?.();
    layer.hidden = true;
  };

  window.playIntro = () => {
    window.stopIntro();
    layer.classList.remove('done');
    layer.hidden = false;
    return new Promise((resolve) => {
      const controller = new AbortController();
      const timers = [];
      const end = () => {
        if (finish !== end) return;
        finish = null;
        controller.abort();
        timers.forEach(clearTimeout);
        video.pause();
        layer.classList.add('done');
        setTimeout(() => { if (!finish) layer.hidden = true; }, 350);
        resolve();
      };
      finish = end;
      const { signal } = controller;
      video.addEventListener('ended', end, { signal });
      video.addEventListener('error', end, { signal });
      const startLimit = setTimeout(end, START_LIMIT_MS);
      timers.push(startLimit, setTimeout(end, TOTAL_LIMIT_MS));
      video.addEventListener('playing', () => clearTimeout(startLimit), { signal });
      if (video.error) video.load();
      video.currentTime = 0;
      video.muted = false;
      // Ohne vorherigen Klick erlauben Browser nur stumme Videos.
      video.play().catch(() => {
        if (finish !== end) return;
        video.muted = true;
        video.play().catch(end);
      });
    });
  };
}
