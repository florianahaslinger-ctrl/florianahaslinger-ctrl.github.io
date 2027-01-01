// Studio-Intro vor jedem Spiel. playIntro() ist fertig, sobald das Video durch ist.
// Fehlt es oder hängt es, geht es trotzdem weiter: Das Intro darf nie ein Spiel versperren.
{
  const START_LIMIT_MS = 10000;
  const TOTAL_LIMIT_MS = 16000;
  // Die Gestaltung steckt hier, damit Skript und Aussehen nie aus verschiedenen Versionen stammen.
  const style = document.createElement('style');
  style.textContent = `
/* Studio-Intro: füllt den Bildschirm, schneidet das Logo aber nie an (es nimmt 60 % der Breite und reicht bis 85 % der Höhe). */
.intro-film { position: fixed; inset: 0; z-index: 10; display: grid; place-content: center; overflow: hidden; background: #050a09; transition: opacity 0.3s; }
.intro-film[hidden] { display: none; }
.intro-film.done { opacity: 0; pointer-events: none; }
.intro-film video { display: block; width: min(max(100vw, 177.8dvh), 150vw, 236dvh); max-width: none; aspect-ratio: 16 / 9; }
@media (max-aspect-ratio: 6 / 5) {
  .intro-film video { -webkit-mask-image: linear-gradient(transparent, #000 13%, #000 87%, transparent); mask-image: linear-gradient(transparent, #000 13%, #000 87%, transparent); }
}
`;
  document.head.append(style);
  const layer = document.createElement('div');
  layer.className = 'intro-film';
  layer.hidden = true;
  const video = document.createElement('video');
  // Kleine Bildschirme bekommen die kleine Datei, damit sie auch bei langsamem Netz rechtzeitig da ist.
  const file = new URL(Math.min(innerWidth, innerHeight) <= 600 ? 'intro-klein.mp4' : 'intro.mp4', document.currentScript.src);
  file.search = new URL(document.currentScript.src).search;
  video.src = file.href;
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
