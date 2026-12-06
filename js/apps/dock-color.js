(() => {
  const dock = document.getElementById('dock');
  if (!dock) return;

  let raf = 0, x = null;

  function paint() {
    raf = 0;
    const icons = dock.querySelectorAll('.dock-icon');
    const reach = (icons[0] ? icons[0].offsetWidth : 76) * 1.7;   // tầm ảnh hưởng của chuột
    icons.forEach(el => {
      let c = 0;
      if (x !== null) {
        const b = el.getBoundingClientRect();
        const d = Math.abs(x - (b.left + b.width / 2));
        const t = Math.max(0, 1 - d / reach);
        c = t * t * (3 - 2 * t);                                  // smoothstep cho mượt
      }
      el.style.setProperty('--c', c.toFixed(3));
    });
  }
  const request = () => { if (!raf) raf = requestAnimationFrame(paint); };

  dock.addEventListener('pointermove', e => { x = e.clientX; request(); });
  dock.addEventListener('pointerleave', () => { x = null; request(); });
})();