(() => {
  const slide = document.querySelector('#explainer-video, #concept-guide');
  const next = slide.querySelector('.guide-next');
  if (next) next.onclick = event => {event.preventDefault(); Reveal.next();};
  const guide = slide.querySelector('iframe');
  Reveal.on('slidechanged', ({previousSlide}) => {
    if (previousSlide === slide) {
      guide.contentWindow.postMessage('guide-pause', location.origin);
      guide.blur();
    }
  });
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== guide.contentWindow ||
        Reveal.getCurrentSlide() !== slide) return;
    switch (event.data?.guideKey) {
      case 'ArrowRight': case 'PageDown': Reveal.next(); break;
      case 'ArrowLeft': case 'PageUp': Reveal.prev(); break;
      case 'h': case 'H': case 't': case 'T':
        document.dispatchEvent(new KeyboardEvent('keydown', {key:event.data.guideKey}));
    }
  });
})();
