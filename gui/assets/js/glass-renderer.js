// All panels share one transparent WebGL surface. The browser still paints the
// controls, text and blurred centers, including content from the music widget.
(function () {
    'use strict';

    const imageURL = new URL('../images/bg.jpg', document.currentScript.src);
    const vertexSource = `
        attribute vec2 corner;
        uniform vec2 view;
        uniform vec4 panel;
        varying vec2 pixel;
        void main() {
            pixel = panel.xy + corner * panel.zw;
            gl_Position = vec4((2.0 * pixel / view - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
        }`;

    const fragmentSource = `
        precision highp float;
        uniform sampler2D sky, snow;
        uniform vec2 snowSize;
        uniform vec4 cover, panel;
        uniform float radius, rim;
        varying vec2 pixel;

        void main() {
            // Rounded rectangle distance and outward normal in CSS pixels.
            vec2 p = pixel - panel.xy - 0.5 * panel.zw;
            vec2 q = abs(p) - 0.5 * panel.zw + radius;
            vec2 arc = max(q, 0.0);
            float d = radius - length(arc) - min(max(q.x, q.y), 0.0);
            if (d <= 0.0 || d >= rim + 6.0) discard;
            vec2 normal = sign(p) * arc / max(length(arc), 1.0);

            // Thicker lens on the small controls, with slight dispersion only
            // near the lip. Blend back to the unmodified scene at the shoulder.
            float edge = 1.0 - d / (rim + 6.0);
            float slope = edge * edge;
            // The wide profile bevel needs a monotonic mapping. A constant
            // depth folds the image back on itself and stretches tiny stars.
            bool profile = rim > 8.0;
            float bend = profile ? 1.65 * d : 23.0;
            vec2 uv = (pixel - cover.xy - normal * bend * slope) / cover.zw;
            vec2 spread = normal * 0.85 * slope / cover.zw;
            vec3 color = vec3(texture2D(sky, uv + spread).r, texture2D(sky, uv).g,
                              texture2D(sky, uv - spread).b);
            if (profile) {
                // Ease into the frosted interior without a hard focus seam.
                vec2 r = (0.5 + 1.55 * smoothstep(0.0, rim, d)) / cover.zw;
                vec2 s = vec2(-r.x, r.y);
                vec3 soft = texture2D(sky, uv + r).rgb + texture2D(sky, uv - r).rgb
                          + texture2D(sky, uv + s).rgb + texture2D(sky, uv - s).rgb;
                color = mix(color, 0.25 * soft, 0.68);
            }

            if (snowSize.x > 0.0) {
                // Keep the flake mapping continuous and one-to-one across the
                // outer lip, so a flake cannot reappear as a stationary ghost.
                vec2 source = pixel - normal * (2.3 * d * slope);
                float flake = texture2D(snow, source / snowSize).a;
                color = mix(color, vec3(1.0), flake);
            }

            // A cool key light from the upper left and a softer opposite glint.
            float key = dot(normal, vec2(-0.58, -0.81));
            float sheen = pow(abs(key), 3.0) * (key > 0.0 ? 1.0 : 0.72);
            float glint = 1.0 - smoothstep(0.65, 2.15, d);
            color *= 1.0 - 0.14 * slope;
            color += vec3(0.84, 0.93, 1.0) * ((0.10 + 0.74 * sheen) * glint
                     + (0.04 + 0.15 * sheen) * slope);
            float alpha = smoothstep(0.0, 0.85, d) * (1.0 - smoothstep(rim, rim + 6.0, d));
            gl_FragColor = vec4(min(color, vec3(1.0)) * alpha, alpha);
        }`;

    function linkProgram(gl) {
        const program = gl.createProgram();
        function attach(type, source) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
            gl.deleteShader(shader);
        }
        attach(gl.VERTEX_SHADER, vertexSource);
        attach(gl.FRAGMENT_SHADER, fragmentSource);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program) || 'Glass shader unavailable');
        }
        gl.useProgram(program);
        const quad = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        const corner = gl.getAttribLocation(program, 'corner');
        gl.enableVertexAttribArray(corner);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
        return program;
    }

    function texture(gl, unit) {
        const handle = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, handle);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return handle;
    }

    window.createGlassRenderer = function ({ onFailure }) {
        const background = document.querySelector('.bg-layer');
        const panels = document.querySelectorAll('.info, .top-control, .mini-player');
        const canvas = document.createElement('canvas');
        canvas.className = 'glass-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
        const gl = canvas.getContext('webgl', { antialias: false, depth: false });
        if (!gl) throw new Error('WebGL unavailable');

        let destroyed = false;
        let snowTexture = null;
        let validated = false;
        const image = new Image();
        const u = {};
        const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        canvas.addEventListener('webglcontextlost', onFailure);

        function upload(source) {
            if (source.width > maxSize || source.height > maxSize) throw new Error('Glass texture too large');
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        }

        image.src = imageURL;
        const ready = image.decode().then(() => {
            if (destroyed) return;
            const program = linkProgram(gl);
            for (const name of ['panel', 'view', 'radius', 'rim', 'cover', 'snow', 'snowSize']) {
                u[name] = gl.getUniformLocation(program, name);
            }
            texture(gl, 0); // sky defaults to texture unit zero
            upload(image);
            // Snow uses only alpha. Keep the canvas pixels premultiplied so
            // the browser can copy them without unpremultiplying every frame.
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            if (gl.getError() !== gl.NO_ERROR) throw new Error('Glass initialization failed');
            document.querySelector('.ui-root').before(canvas);
        });

        function draw(level, snowCanvas) {
            if (destroyed) return;
            if (gl.isContextLost()) throw new Error('Glass context lost');
            const { width, height } = canvas.getBoundingClientRect();
            if (!width || !height) return;
            const bg = background.getBoundingClientRect();
            const scale = Math.max(bg.width / image.naturalWidth, bg.height / image.naturalHeight);
            const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
            gl.uniform4f(u.cover, bg.left + (bg.width - w) / 2, bg.top + (bg.height - h) / 2, w, h);
            gl.uniform2f(u.view, width, height);

            // Limit the transparent buffer's cost on 4K and high-DPI screens.
            const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4000000 / (width * height)))
                * (level === 'light' ? 0.6 : 1);
            const cols = Math.max(1, Math.round(width * ratio));
            const rows = Math.max(1, Math.round(height * ratio));
            if (canvas.width !== cols || canvas.height !== rows) {
                canvas.width = cols;
                canvas.height = rows;
                validated = false;
            }
            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
            gl.clear(gl.COLOR_BUFFER_BIT);

            // When refraction is off, let the original snow fall over the rim.
            const snow = level === 'full' && snowCanvas;
            if (snow) {
                if (!snowTexture) {
                    snowTexture = texture(gl, 1);
                    canvas.style.zIndex = '2';
                    validated = false;
                }
                upload(snow);
            } else if (snowTexture) {
                gl.deleteTexture(snowTexture);
                snowTexture = null;
                canvas.style.zIndex = '0';
            }
            gl.uniform1i(u.snow, snow ? 1 : 0);
            gl.uniform2f(u.snowSize, snow ? snow.width : 0, snow ? snow.height : 0);
            for (const panel of panels) {
                const rect = panel.getBoundingClientRect();
                if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= height) continue;
                gl.uniform4f(u.panel, rect.left, rect.top, rect.width, rect.height);
                gl.uniform1f(u.radius, parseFloat(getComputedStyle(panel).borderTopLeftRadius));
                gl.uniform1f(u.rim, panel.classList.contains('info') ? 10 : 6);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            }
            // Check the first frame after allocating buffers, not every frame.
            if (!validated) {
                if (gl.getError() !== gl.NO_ERROR) throw new Error('Glass draw failed');
                validated = true;
            }
        }

        function destroy() {
            if (destroyed) return;
            destroyed = true;
            canvas.removeEventListener('webglcontextlost', onFailure);
            canvas.remove();
            if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
        return { ready, draw, destroy };
    };
})();
