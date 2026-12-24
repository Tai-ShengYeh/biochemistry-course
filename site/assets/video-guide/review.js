// Keep the review exercises in the page's normal scroll on small screens.
(() => {
  const frame = document.querySelector('#concept-guide iframe');
  if (!frame || !window.ResizeObserver) return;
  let observer;
  function fit() {
    const body = frame.contentDocument?.body;
    if (!body) return;
    observer?.disconnect();
    observer = new ResizeObserver(() => {
      frame.style.height = Math.ceil(body.getBoundingClientRect().height) + 4 + 'px';
    });
    observer.observe(body);
  }
  frame.addEventListener('load', fit);
  fit();
})();
