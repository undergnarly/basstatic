(() => {
  const toggle = document.querySelector('.snow-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.className = 'snowfall';
  layer.setAttribute('aria-hidden', 'true');
  const shapes = [
    'M12 1v22M9 4l3 3 3-3M9 20l3-3 3 3',
    'M12 2v20M10 3l2 3 2-3M10 21l2-3 2 3M9 6l3 3 3-3M9 18l3-3 3 3',
    'M12 2v20M9 6l3-3 3 3M9 18l3 3 3-3'
  ];

  function setSnow(on) {
    toggle.setAttribute('aria-pressed', String(on));
    toggle.title = on ? 'Turn snow off' : 'Turn snow on';
    layer.remove();
    layer.replaceChildren();
    if (!on) return;

    const count = Math.min(36, Math.max(14, Math.round(innerWidth / 34)));
    for (let i = 0; i < count; i++) {
      const flake = toggle.querySelector('svg').cloneNode(true);
      const duration = 14 + Math.random() * 14;
      const size = 9 + Math.random() * 15;
      flake.querySelectorAll('path').forEach(path => path.setAttribute('d', shapes[i % shapes.length]));
      flake.style.width = flake.style.height = size + 'px';
      flake.style.left = (i + Math.random()) * 100 / count + '%';
      flake.style.animationDuration = duration + 's';
      flake.style.animationDelay = -Math.random() * duration + 's';
      flake.style.setProperty('--drift', (i % 2 ? 1 : -1) * (12 + Math.random() * 32) + 'px');
      layer.append(flake);
    }
    document.body.append(layer);
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const on = !layer.isConnected;
    setSnow(on);
    try { sessionStorage.setItem('basstatic-snow-11', String(on)); } catch {}
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) setSnow(false);
  });
  try {
    if (!reducedMotion.matches && sessionStorage.getItem('basstatic-snow-11') === 'true') setSnow(true);
  } catch {}
})();
