export function setupPhotoViewer(experience) {
  const dialog = document.getElementById('photo-viewer');
  const image = document.getElementById('full-photo');
  const count = document.getElementById('photo-count');
  const items = experience.photoWall.items;
  let index = 0;
  let touch;
  // A touch released on the canvas can emit a click over the newly opened dialog.
  // Act only on taps that began here or keyboard-generated clicks.
  let pressedInside = false;
  dialog.addEventListener('pointerdown', () => { pressedInside = true; });
  dialog.addEventListener('click', event => {
    if (event.detail && !pressedInside) event.stopImmediatePropagation();
    pressedInside = false;
  }, true);

  function display(next) {
    index = (next + items.length) % items.length;
    image.src = items[index].dataUrl;
    image.alt = '第 ' + (index + 1) + ' 张照片';
    count.textContent = (index + 1) + ' / ' + items.length;
  }

  function close() {
    experience.exitFocus();
  }

  document.getElementById('previous-photo').onclick = () => display(index - 1);
  document.getElementById('next-photo').onclick = () => display(index + 1);
  document.getElementById('close-photo').onclick = close;
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') display(index - 1);
    if (event.key === 'ArrowRight') display(index + 1);
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === image) close();
  });
  dialog.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  dialog.addEventListener('touchend', event => {
    if (!touch || items.length < 2) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      pressedInside = false;
      display(index + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  return {
    get open() { return dialog.open; },
    show(id) {
      const next = items.findIndex(item => item.id === id);
      if (next < 0) {
        if (dialog.open) dialog.close();
        image.removeAttribute('src');
        return;
      }
      pressedInside = false;
      display(next);
      document.getElementById('photo-navigation').hidden = items.length < 2;
      if (!dialog.open) dialog.showModal();
    },
  };
}
