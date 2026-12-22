(function () {
    const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const background = document.querySelector('.bg-layer');
    let x = 0, y = 0, targetX = 0, targetY = 0, frameId = 0;

    function animate() {
        x += (targetX - x) * 0.08;
        y += (targetY - y) * 0.08;
        background.style.transform = `translate(${x}px, ${y}px)`;
        window.dispatchEvent(new Event('hatomagi:parallax'));
        frameId = Math.hypot(targetX - x, targetY - y) > 0.05
            ? requestAnimationFrame(animate) : 0;
    }

    function move(event) {
        targetX = (0.5 - event.clientX / innerWidth) * 24;
        targetY = (0.5 - event.clientY / innerHeight) * 24;
        if (!frameId) frameId = requestAnimationFrame(animate);
    }

    function configure() {
        if (motion.matches) {
            window.addEventListener('mousemove', move);
        } else {
            window.removeEventListener('mousemove', move);
            cancelAnimationFrame(frameId);
            frameId = x = y = 0;
            background.style.transform = '';
            window.dispatchEvent(new Event('hatomagi:parallax'));
        }
    }

    motion.addEventListener('change', configure);
    configure();
})();
