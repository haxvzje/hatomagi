// Canvas-based snow effect with a small toggle persisted to localStorage
(function () {
  const KEY = 'snowEnabled';
  let frameId, canvas, ctx, flakes = [], running = false, width = 0, height = 0;

  function createCanvas() {
    canvas = document.createElement('canvas');
    canvas.id = 'snow-canvas';
    canvas.className = 'snow-canvas';
    canvas.style.position = 'fixed';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '1';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    makeFlakes(Math.max(30, Math.floor(width / 20)));
  }

  function makeFlakes(count = 75) {
    flakes = [];
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * -height,
        r: Math.random() * 3 + 1,
        d: Math.random() * 1,
        vx: (Math.random() * 0.6) - 0.3
      });
    }
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function update() {
    if (!running) return;
    for (let f of flakes) {
      f.y += f.r * 0.3 + f.d * 0.5; // slower, calmer fall
      f.x += f.vx;
      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;
    }
    draw();
    // Queue the next snow frame before Glass schedules its matching redraw.
    frameId = requestAnimationFrame(update);
    window.dispatchEvent(new CustomEvent('hatomagi:snow', { detail: canvas }));
  }

  function start() {
    if (running) return;
    running = true;
    if (!canvas) createCanvas();
    frameId = requestAnimationFrame(update);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frameId);
    window.removeEventListener('resize', resize);
    if (canvas && canvas.parentElement) canvas.parentElement.removeChild(canvas);
    canvas = null;
    ctx = null;
    window.dispatchEvent(new CustomEvent('hatomagi:snow', { detail: null }));
  }

  function readEnabled(key) {
    try {
      return localStorage.getItem(key) !== 'false';
    } catch {
      return true;
    }
  }

  function saveEnabled(key, enabled) {
    try {
      localStorage.setItem(key, String(enabled));
    } catch {
      // The controls still work for this visit when storage is blocked.
    }
  }

  function toggle() {
    const next = !running;
    saveEnabled(KEY, next);
    if (next) start(); else stop();
    updateToggleUI(next);
  }

  function updateToggleUI(enabled) {
    let btn = document.querySelector('.snow-toggle');
    if (!btn) return;
    btn.innerHTML = enabled
      ? '<i class="fa-solid fa-snowflake"></i> Snow: On'
      : '<i class="fa-solid fa-snowflake"></i> Snow: Off';
  }

  // Initialize based on localStorage
  function init() {
    const stored = readEnabled(KEY);
    document.querySelector('.snow-toggle').addEventListener('click', toggle);
    updateToggleUI(stored);
    if (stored) start();

    const CAT_KEY = 'onekoEnabled';
    const catBtn = document.querySelector('.oneko-toggle');
    let catEnabled = readEnabled(CAT_KEY);
    const cat = document.getElementById('oneko');
    function updateCat() {
      if (cat) cat.style.display = catEnabled ? 'block' : 'none';
      catBtn.innerHTML = catEnabled
        ? '<i class="fa-solid fa-cat"></i> Cat: On'
        : '<i class="fa-solid fa-cat"></i> Cat: Off';
    }
    updateCat();
    catBtn.addEventListener('click', () => {
      catEnabled = !catEnabled;
      saveEnabled(CAT_KEY, catEnabled);
      updateCat();
    });
  }

  // Expose toggle globally for debugging
  window.toggleSnow = toggle;
  document.addEventListener('DOMContentLoaded', init);
})();
