// Keep the visitor's preference separate from the quality currently on screen.
(function () {
    'use strict';

    const root = document.documentElement;
    const button = document.querySelector('.glass-toggle');
    const label = button.querySelector('span');
    const status = document.querySelector('.glass-status');
    const key = 'glassEnabled';
    let preference;
    try {
        preference = localStorage.getItem(key);
    } catch {
        // Storage is optional. The toggle still works for this visit.
    }

    let session = null;
    let baseline = 0;
    let measuring = 0;
    let resizeUntil = 0;
    let suspended = false;
    let messageTimer;

    function show(level, reason = '') {
        if (level) root.dataset.glass = level;
        else delete root.dataset.glass;
        const text = level ? 'Glass: On' : 'Glass: Off';
        if (label.textContent !== text) label.textContent = text;
        button.setAttribute('aria-pressed', String(Boolean(level)));
        button.title = reason || (level ? 'Switch to Blur' : 'Switch to Liquid Glass');
    }

    function stop(reason) {
        suspended = Boolean(reason);
        clearTimeout(messageTimer);
        status.textContent = '';
        if (reason && (preference === 'true' || root.dataset.glass)) {
            status.textContent = reason;
            messageTimer = setTimeout(() => { status.textContent = ''; }, 3500);
        }
        cancelAnimationFrame(measuring);
        measuring = 0;
        const previous = session;
        session = null;
        if (previous) {
            previous.events.abort();
            previous.observer?.disconnect();
            cancelAnimationFrame(previous.frame);
            previous.renderer?.destroy();
        }
        show(null, reason);
    }

    // Compare visible, consecutive frames with the same page in Blur.
    // The first window after a quality change starts with a short warm-up.
    function checkSpeed(state, time) {
        if (time < resizeUntil || !state.last) {
            state.start = time + 300;
            state.slowRuns = 0;
            state.total = state.late = 0;
        } else if (time >= state.start) {
            state.total++;
            if (time - state.last > baseline * 1.5) state.late++;
            if (time - state.start >= 1000) {
                state.slowRuns = state.late > state.total * 0.2 ? state.slowRuns + 1 : 0;
                state.start = time;
                state.total = state.late = 0;
            }
        }
        state.last = time;
        if (state.slowRuns < 2) return;
        if (state.level === 'light') {
            stop('Switched to Blur for smoother performance.');
            return;
        }
        state.level = state.level === 'full' && state.snow ? 'background' : 'light';
        state.last = 0;
        state.probeUntil = time + 2500;
    }

    function start() {
        const state = {
            events: new AbortController(),
            snow: document.getElementById('snow-canvas'),
            frame: 0,
            level: 'full'
        };
        session = state;
        const options = { signal: state.events.signal };

        function failed() {
            if (session === state) stop('Liquid Glass unavailable. Select to retry.');
        }

        function requestDraw() {
            state.dirty = true;
            if (!state.frame && !document.hidden && session === state) {
                state.frame = requestAnimationFrame(draw);
            }
        }

        function draw(time) {
            state.frame = 0;
            if (session !== state || document.hidden) return;
            // Never count idle time between occasional scrolls as dropped frames.
            if (!state.dirty && time >= state.probeUntil) {
                state.last = 0;
                return;
            }
            state.dirty = false;
            checkSpeed(state, time);
            if (session !== state) return;
            try {
                state.renderer.draw(state.level, state.snow);
            } catch {
                failed();
                return;
            }
            if (session !== state) return;
            if (root.dataset.glass !== state.level) show(state.level);
            state.frame = requestAnimationFrame(draw);
        }

        function observe() {
            if (session !== state) return;
            state.snow = document.getElementById('snow-canvas');
            state.probeUntil = performance.now() + 2500;
            window.addEventListener('hatomagi:snow', event => {
                state.snow = event.detail;
                if (state.level === 'full') requestDraw();
            }, options);
            window.addEventListener('hatomagi:parallax', requestDraw, options);
            window.addEventListener('scroll', requestDraw, options);
            document.querySelector('.ui-root').addEventListener('scroll', requestDraw, options);
            window.addEventListener('resize', requestDraw, options);
            window.visualViewport?.addEventListener('scroll', requestDraw, options);
            window.visualViewport?.addEventListener('resize', () => {
                resizeUntil = performance.now() + 300;
                requestDraw();
            }, options);
            document.addEventListener('visibilitychange', () => {
                state.last = 0;
                requestDraw();
            }, options);
            state.observer = new ResizeObserver(requestDraw);
            document.querySelectorAll('.info, .toolbar, .top-control, .mini-player, .ui-root, .ui-content')
                .forEach(element => state.observer.observe(element));
            requestDraw();
        }

        try {
            state.renderer = window.createGlassRenderer({ onFailure: failed });
            state.renderer.ready.then(observe).catch(failed);
        } catch {
            failed();
        }
    }

    function measureBlur() {
        const explicit = preference === 'true';
        const intervals = [];
        let last;
        function sample(time) {
            measuring = 0;
            if (document.hidden || preference === 'false' || session) return;
            if (!explicit && time < resizeUntil) intervals.length = 0;
            else if (last) intervals.push(time - last);
            last = time;
            if (intervals.length < (explicit ? 6 : 18)) {
                measuring = requestAnimationFrame(sample);
                return;
            }
            intervals.sort((a, b) => a - b);
            const median = intervals[Math.floor(intervals.length / 2)];
            baseline = Math.min(34, median);
            if (explicit || (median <= 34 && intervals[14] <= median * 1.5)) start();
        }
        measuring = requestAnimationFrame(sample);
    }

    function restore() {
        if (suspended || document.hidden || session || measuring || preference === 'false') return;
        if (!baseline) measureBlur();
        else if (preference === 'true') start();
    }

    button.addEventListener('click', () => {
        const enable = !session && !(measuring && preference === 'true');
        preference = String(enable);
        try {
            localStorage.setItem(key, preference);
        } catch {
            // A blocked write should never prevent a mode change.
        }
        stop();
        if (enable) restore();
    });
    window.addEventListener('resize', () => { resizeUntil = performance.now() + 300; });
    window.addEventListener('pagehide', () => {
        stop();
        baseline = 0;
    });
    window.addEventListener('pageshow', restore);
    document.addEventListener('visibilitychange', restore);
    show(null);
    button.hidden = false;
    restore();
})();
