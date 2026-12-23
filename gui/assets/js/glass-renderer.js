// All panels share one WebGL surface for continuous refraction and highlights.
// The browser still paints the controls, text and artwork.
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
        uniform vec4 snowBounds;
        uniform vec4 cover, panel;
        uniform float radius, rim;
        varying vec2 pixel;

        void main() {
            // Signed distance to the rounded outline, in CSS pixels.
            vec2 p = pixel - panel.xy - 0.5 * panel.zw;
            vec2 q = abs(p) - 0.5 * panel.zw + radius;
            vec2 arc = max(q, 0.0);
            float d = radius - length(arc) - min(max(q.x, q.y), 0.0);
            if (d <= 0.0) discard;
            vec2 normal = length(arc) > 0.0
                ? sign(p) * normalize(arc)
                : (q.x > q.y ? vec2(sign(p.x), 0.0) : vec2(0.0, sign(p.y)));

            // The curved shoulder eases into the flat face. Its displacement
            // stays monotonic so small stars and snowflakes are not doubled.
            float bevel = min(rim, 0.5 * min(panel.z, panel.w));
            float curve = 1.0 - smoothstep(0.0, bevel, d);
            vec2 source = pixel - normal * (0.55 * bevel * curve);
            vec2 uv = (source - cover.xy) / cover.zw;

            // One continuous optical surface, not a separately blurred inset.
            // Soften the background gently while keeping its original colors.
            vec2 r = mix(0.65, 3.0, 1.0 - curve) / cover.zw;
            vec3 color = texture2D(sky, uv).rgb * 0.28;
            color += 0.12 * (texture2D(sky, uv + vec2(r.x, 0.0)).rgb
                          + texture2D(sky, uv - vec2(r.x, 0.0)).rgb
                          + texture2D(sky, uv + vec2(0.0, r.y)).rgb
                          + texture2D(sky, uv - vec2(0.0, r.y)).rgb);
            vec2 diag = vec2(-r.x, r.y);
            color += 0.06 * (texture2D(sky, uv + r).rgb + texture2D(sky, uv - r).rgb
                          + texture2D(sky, uv + diag).rgb + texture2D(sky, uv - diag).rgb);

            // A trace of chromatic dispersion at the curved lip.
            if (curve > 0.0) {
                vec2 spread = normal * (0.7 * curve) / cover.zw;
                color.rb = mix(color.rb, vec2(texture2D(sky, uv + spread).r,
                                              texture2D(sky, uv - spread).b), 0.45 * curve);
            }

            if (snowBounds.z > 0.0) {
                vec2 snowUV = (source - snowBounds.xy) / snowBounds.zw;
                // Offscreen content must not repeat the edges of the snow texture.
                if (all(greaterThanEqual(snowUV, vec2(0.0))) &&
                    all(lessThanEqual(snowUV, vec2(1.0)))) {
                    float flake = texture2D(snow, snowUV).a;
                    color = mix(color, vec3(1.0), flake);
                }
            }

            // Directional specular light, with a narrow highlight and a
            // softer shoulder. No second border or constant grey tint.
            float key = dot(normal, vec2(-0.58, -0.81));
            float sheen = pow(abs(key), 4.0) * (key > 0.0 ? 1.0 : 0.65);
            float glint = 1.0 - smoothstep(0.8, 2.5, d);
            color *= 1.0 - 0.07 * curve;
            color = mix(color, vec3(0.92, 0.97, 1.0),
                        (0.12 + 0.68 * sheen) * glint + 0.08 * sheen * curve);
            float alpha = smoothstep(0.0, 1.0, d);
            gl_FragColor = vec4(color * alpha, alpha);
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
            for (const name of ['panel', 'view', 'radius', 'rim', 'cover', 'snow', 'snowBounds']) {
                u[name] = gl.getUniformLocation(program, name);
            }
            texture(gl, 0); // sky defaults to texture unit zero
            upload(image);
            // Snow uses only alpha. Keep the canvas pixels premultiplied so
            // the browser can copy them without unpremultiplying every frame.
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            if (gl.getError() !== gl.NO_ERROR) throw new Error('Glass initialization failed');
            // On compact layouts the canvas scrolls with the panels, even
            // before a new WebGL frame arrives from the main thread.
            document.querySelector('.ui-content').prepend(canvas);
        });

        function draw(level, snowCanvas) {
            if (destroyed) return;
            if (gl.isContextLost()) throw new Error('Glass context lost');
            const { left, top, width, height } = canvas.getBoundingClientRect();
            if (!width || !height) return;
            const bg = background.getBoundingClientRect();
            const scale = Math.max(bg.width / image.naturalWidth, bg.height / image.naturalHeight);
            const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
            // Convert every screen-space rectangle to the actual canvas origin.
            gl.uniform4f(u.cover, bg.left - left + (bg.width - w) / 2,
                bg.top - top + (bg.height - h) / 2, w, h);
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

            // When snow refraction is off, let the original snow fall over the glass.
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
            if (snow) {
                const bounds = snow.getBoundingClientRect();
                gl.uniform4f(u.snowBounds, bounds.left - left, bounds.top - top,
                    bounds.width, bounds.height);
            } else {
                gl.uniform4f(u.snowBounds, 0, 0, 0, 0);
            }
            for (const panel of panels) {
                const rect = panel.getBoundingClientRect();
                const x = rect.left - left, y = rect.top - top;
                if (!rect.width || !rect.height || x + rect.width <= 0 || x >= width
                    || y + rect.height <= 0 || y >= height) continue;
                gl.uniform4f(u.panel, x, y, rect.width, rect.height);
                gl.uniform1f(u.radius, parseFloat(getComputedStyle(panel).borderTopLeftRadius));
                gl.uniform1f(u.rim, panel.classList.contains('info') ? 22
                    : panel.classList.contains('mini-player') ? 16 : 12);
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
