// Playback controls for project recordings.
{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const setBtn = (btn, paused, word) => {
    btn.setAttribute('aria-pressed', String(paused));
    btn.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
    btn.querySelector('span').textContent = (paused ? 'Play' : 'Pause') + (word ? ' ' + word : '');
  };

  // Videos: each [data-video-toggle] controls the video in its own figure.
  // No autoplay under reduced motion; each video pauses when scrolled away to save battery.
  document.querySelectorAll('[data-video-toggle]').forEach((btn) => {
    const video = btn.closest('figure') && btn.closest('figure').querySelector('video');
    if (!video) return;
    let userPaused = reduce.matches;
    const sync = () => setBtn(btn, video.paused, 'video');
    const tryPlay = () => { const p = video.play(); if (p && p.catch) p.catch(() => sync()); };
    if (reduce.matches) { video.removeAttribute('autoplay'); video.pause(); }
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    btn.addEventListener('click', () => {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !userPaused) tryPlay();
          else if (!e.isIntersecting && !video.paused) video.pause();
        });
      }, { threshold: 0.25 });
      io.observe(video);
    }
    sync();
  });
}
