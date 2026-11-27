/* -------------------------------------------

Name: 		Ruizarch
Version:    1.0
Developer:	Nazar Miller (millerDigitalDesign)
Portfolio:  https://themeforest.net/user/millerdigitaldesign/portfolio?ref=MillerDigitalDesign

p.s. I am available for Freelance hire (UI design, web development). email: miller.themes@gmail.com

------------------------------------------- */

$(function () {

    "use strict";

    function ensurePageAwareChatbot() {
        if (document.getElementById("chatbot-container")) return;

        const hasChatbotScript = Array.from(document.scripts).some(function (script) {
            return /(?:^|\/)chatbot\.js(?:\?|$)/.test(script.src);
        });
        if (hasChatbotScript) return;

        const chatbotScript = document.createElement("script");
        chatbotScript.src = new URL("chatbot.js?v=conversational-20261017", document.baseURI).href;
        chatbotScript.dataset.pageAwareChatbot = "true";
        document.head.appendChild(chatbotScript);
    }

    ensurePageAwareChatbot();

    function addSignatureNetworkCanvases() {
        document.querySelectorAll(".mil-inner-banner:not([data-network-motif])").forEach(function (banner) {
            if (!banner.querySelector(".mil-network-canvas")) {
                const canvas = document.createElement("canvas");
                canvas.className = "mil-network-canvas";
                canvas.dataset.networkTheme = "signature-dark";
                canvas.setAttribute("aria-hidden", "true");
                banner.insertBefore(canvas, banner.firstChild);
            }
            banner.dataset.networkMotif = "true";
        });
    }

    function initInteractiveNetworks() {
        addSignatureNetworkCanvases();
        document.querySelectorAll(".mil-network-canvas:not([data-network-ready])").forEach(function (canvas) {
            const section = canvas.parentElement;
            const context = canvas.getContext("2d");
            const isLightTheme = canvas.dataset.networkTheme === "light";
            const isSignatureDark = canvas.dataset.networkTheme === "signature-dark";
            const isHomeHero = canvas.dataset.networkTheme === "home-hero";
            const isSoftNetwork = isLightTheme || isSignatureDark;

            if (!section || !context) return;

            canvas.dataset.networkReady = "true";

            const pointer = { x: 0, y: 0, active: false };
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
            const ripples = [];
            let width = 0;
            let height = 0;
            let pixelRatio = 1;
            let connectionDistance = 205;
            let points = [];
            let isInViewport = true;

            function resize() {
                const bounds = section.getBoundingClientRect();
                const nextWidth = Math.max(1, bounds.width);
                const nextHeight = Math.max(1, bounds.height);

                if (nextWidth === width && nextHeight === height) return;

                width = nextWidth;
                height = nextHeight;
                connectionDistance = isHomeHero ? (width < 700 ? 146 : 198) : width < 700 ? 180 : 245;
                pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
                canvas.width = Math.round(width * pixelRatio);
                canvas.height = Math.round(height * pixelRatio);
                context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

                const pointCount = isHomeHero
                    ? Math.min(width < 700 ? 82 : 210, Math.max(width < 700 ? 58 : 120, Math.round((width * height) / (width < 700 ? 4700 : 11500))))
                    : Math.min(isLightTheme ? 220 : 260, Math.max(width < 700 ? 68 : 72, Math.round((width * height) / (isLightTheme ? 11000 : 9000))));
                points = Array.from({ length: pointCount }, function () {
                    const angle = Math.random() * Math.PI * 2;
                    const radius = Math.sqrt(Math.random());
                    const mobile = width < 700;
                    const anchorX = isHomeHero
                        ? width * (mobile ? 0.62 : 0.74) + Math.cos(angle) * width * (mobile ? 0.46 : 0.32) * radius
                        : Math.random() * width;
                    const anchorY = isHomeHero
                        ? height * 0.51 + Math.sin(angle) * height * 0.55 * radius
                        : Math.random() * height;
                    const x = Math.max(0, Math.min(width, anchorX));
                    const y = Math.max(0, Math.min(height, anchorY));
                    return {
                        x: x,
                        y: y,
                        anchorX: x,
                        anchorY: y,
                        vx: (Math.random() - 0.5) * (isHomeHero ? 0.24 : 0.46),
                        vy: (Math.random() - 0.5) * (isHomeHero ? 0.24 : 0.46)
                    };
                });
            }

            function draw() {
                resize();
                context.clearRect(0, 0, width, height);
                const now = performance.now();

                if (pointer.active) {
                    const glowRadius = isHomeHero ? 270 : 190;
                    const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, glowRadius);
                    glow.addColorStop(0, isHomeHero ? "rgba(24, 221, 202, 0.20)" : isLightTheme ? "rgba(18, 145, 148, 0.045)" : isSignatureDark ? "rgba(18, 214, 195, 0.065)" : "rgba(18, 214, 195, 0.10)");
                    if (isHomeHero) glow.addColorStop(0.38, "rgba(18, 151, 165, 0.085)");
                    glow.addColorStop(1, isSoftNetwork ? "rgba(18, 145, 148, 0)" : "rgba(18, 214, 195, 0)");
                    context.fillStyle = glow;
                    context.fillRect(pointer.x - glowRadius, pointer.y - glowRadius, glowRadius * 2, glowRadius * 2);
                }

                for (let i = 0; i < points.length; i += 1) {
                    const point = points[i];

                    if (!reduceMotion.matches) {
                        if (pointer.active) {
                            const dx = point.x - pointer.x;
                            const dy = point.y - pointer.y;
                            const distance = Math.hypot(dx, dy);

                            const interactionRadius = isHomeHero ? 210 : 145;
                            if (distance > 0 && distance < interactionRadius) {
                                const force = ((interactionRadius - distance) / interactionRadius) * (isHomeHero ? 0.055 : 0.42);
                                const direction = isHomeHero ? -1 : 1;
                                point.vx += (dx / distance) * force * direction;
                                point.vy += (dy / distance) * force * direction;
                            }
                        }

                        if (isHomeHero) {
                            point.vx += (point.anchorX - point.x) * 0.00045;
                            point.vy += (point.anchorY - point.y) * 0.00045;
                        }

                        const maxVelocity = isHomeHero ? 0.5 : 0.9;
                        point.vx = Math.max(-maxVelocity, Math.min(maxVelocity, point.vx * 0.995));
                        point.vy = Math.max(-maxVelocity, Math.min(maxVelocity, point.vy * 0.995));
                        point.x += point.vx;
                        point.y += point.vy;

                        if (point.x < -10 || point.x > width + 10) point.vx *= -1;
                        if (point.y < -10 || point.y > height + 10) point.vy *= -1;
                        point.x = Math.max(0, Math.min(width, point.x));
                        point.y = Math.max(0, Math.min(height, point.y));
                    }

                    for (let j = i + 1; j < points.length; j += 1) {
                        const other = points[j];
                        const dx = point.x - other.x;
                        const dy = point.y - other.y;
                        const distance = Math.hypot(dx, dy);

                        if (distance > connectionDistance) continue;

                        let hoverStrength = 0;
                        if (pointer.active) {
                            const midpointX = (point.x + other.x) / 2;
                            const midpointY = (point.y + other.y) / 2;
                            const pointerDistance = Math.hypot(midpointX - pointer.x, midpointY - pointer.y);
                            hoverStrength = Math.max(0, 1 - pointerDistance / 190);
                        }

                        const baseOpacity = isHomeHero ? 0.18 : isLightTheme ? 0.14 : isSignatureDark ? 0.13 : 0.25;
                        const hoverOpacity = isHomeHero ? 0.78 : isLightTheme ? 0.34 : isSignatureDark ? 0.46 : 0.7;
                        const midpointX = (point.x + other.x) / 2;
                        const compositionFade = isHomeHero ? Math.max(0.12, Math.min(1, (midpointX / width - 0.12) / 0.68)) : 1;
                        const opacity = (1 - distance / connectionDistance) * (baseOpacity + hoverStrength * hoverOpacity) * compositionFade;
                        const lineColor = isHomeHero ? "70, 235, 221" : isLightTheme ? "20, 112, 119" : "72, 255, 232";
                        context.strokeStyle = "rgba(" + lineColor + ", " + opacity + ")";
                        context.lineWidth = isHomeHero ? 0.55 + hoverStrength * 1.1 : isSoftNetwork ? 0.55 + hoverStrength * 0.8 : 0.7 + hoverStrength * 1.05;
                        context.beginPath();
                        context.moveTo(point.x, point.y);
                        context.lineTo(other.x, other.y);
                        context.stroke();

                        if (isHomeHero && !reduceMotion.matches && (i * 3 + j) % 10 === 0) {
                            const signalProgress = (now * 0.0001 + i * 0.137 + j * 0.043) % 1;
                            const signalX = point.x + (other.x - point.x) * signalProgress;
                            const signalY = point.y + (other.y - point.y) * signalProgress;
                            context.beginPath();
                            context.arc(signalX, signalY, 1.35 + hoverStrength, 0, Math.PI * 2);
                            context.fillStyle = "rgba(142, 255, 243, " + (0.42 + hoverStrength * 0.45) + ")";
                            context.shadowColor = "rgba(42, 242, 222, 0.82)";
                            context.shadowBlur = 8;
                            context.fill();
                            context.shadowBlur = 0;
                        }
                    }

                    const pointDistance = pointer.active ? Math.hypot(point.x - pointer.x, point.y - pointer.y) : Infinity;
                    const pointGlow = Math.max(0, 1 - pointDistance / 155);
                    context.beginPath();
                    const pointRadius = isHomeHero ? 0.85 : isLightTheme ? 0.8 : isSignatureDark ? 0.95 : 1.25;
                    const pointOpacity = isHomeHero ? 0.34 : isLightTheme ? 0.22 : isSignatureDark ? 0.24 : 0.42;
                    const pointColor = isHomeHero ? "126, 255, 239" : isLightTheme ? "20, 112, 119" : "112, 255, 236";
                    context.arc(point.x, point.y, pointRadius + pointGlow * (isHomeHero ? 2.6 : isSoftNetwork ? 1.2 : 2), 0, Math.PI * 2);
                    context.fillStyle = "rgba(" + pointColor + ", " + (pointOpacity + pointGlow * 0.55) + ")";
                    context.fill();

                    if (isHomeHero && pointGlow > 0.55) {
                        context.beginPath();
                        context.arc(point.x, point.y, 4 + pointGlow * 4, 0, Math.PI * 2);
                        context.strokeStyle = "rgba(87, 255, 232, " + (pointGlow * 0.4) + ")";
                        context.lineWidth = 0.8;
                        context.stroke();
                    }
                }

                const activeRipples = ripples.filter(function (ripple) {
                    return now - ripple.startedAt < 1100;
                });
                ripples.length = 0;
                activeRipples.forEach(function (ripple) {
                    ripples.push(ripple);
                    const progress = reduceMotion.matches ? 0 : (now - ripple.startedAt) / 1100;
                    context.beginPath();
                    context.arc(ripple.x, ripple.y, 18 + progress * 250, 0, Math.PI * 2);
                    context.strokeStyle = "rgba(86, 255, 231, " + ((1 - progress) * 0.56) + ")";
                    context.lineWidth = 1 + (1 - progress) * 1.5;
                    context.shadowColor = "rgba(49, 235, 221, 0.72)";
                    context.shadowBlur = 14 * (1 - progress);
                    context.stroke();
                    context.shadowBlur = 0;
                });

                if (!reduceMotion.matches && canvas.isConnected && isInViewport) {
                    window.requestAnimationFrame(draw);
                }
            }

            section.addEventListener("pointermove", function (event) {
                const bounds = canvas.getBoundingClientRect();
                pointer.x = event.clientX - bounds.left;
                pointer.y = event.clientY - bounds.top;
                pointer.active = true;
                if (reduceMotion.matches) draw();
            }, { passive: true });

            section.addEventListener("pointerleave", function () {
                pointer.active = false;
                if (reduceMotion.matches) draw();
            }, { passive: true });

            section.addEventListener("pointerdown", function (event) {
                if (!isHomeHero || event.target.closest("a, button")) return;
                const bounds = canvas.getBoundingClientRect();
                const x = event.clientX - bounds.left;
                const y = event.clientY - bounds.top;
                pointer.x = x;
                pointer.y = y;
                pointer.active = true;
                ripples.push({ x: x, y: y, startedAt: performance.now() });
                if (reduceMotion.matches) draw();
            }, { passive: true });

            if (typeof ResizeObserver !== "undefined") {
                new ResizeObserver(resize).observe(section);
            } else {
                window.addEventListener("resize", resize, { passive: true });
            }

            if (typeof IntersectionObserver !== "undefined") {
                const visibilityObserver = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        isInViewport = entry.isIntersecting;
                        if (isInViewport && !reduceMotion.matches) draw();
                    });
                }, { rootMargin: "120px" });
                visibilityObserver.observe(section);
            }

            draw();
        });
    }

    initInteractiveNetworks();

    /***************************

    matrix fields
    WebGL dot-matrix backdrops, one engine with two looks:
    - "horizon" (home hero): a dot terrain to the horizon that assembles
      from the foreground once the preloader clears, swells slowly, sends
      signal bands toward the horizon and ripples under the pointer.
    - "grid" (home services): a flat LED-style matrix with travelling light
      waves, a diagonal scan line and a pointer glow.
    Each field renders only while on screen; one still frame under
    reduced motion; the section keeps its navy fill if WebGL is missing.

    ***************************/
    const matrixFieldCleanups = [];

    const MATRIX_HORIZON_VERTEX = [
        "attribute vec2 aGrid;",
        "attribute float aSeed;",
        "uniform float uTime;",
        "uniform float uAspect;",
        "uniform vec2 uPointer;",
        "uniform float uPointerAmp;",
        "uniform float uPitch;",
        "uniform float uPixelRatio;",
        "uniform float uSize;",
        "uniform float uIntro;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "const float FOCAL = 1.9;",
        "const float CAM_H = 1.15;",
        "float terrain(vec2 p, float t) {",
        "  float h = 0.24 * sin(p.x * 0.55 + t * 0.30) * cos(p.y * 0.42 - t * 0.21);",
        "  h += 0.11 * sin(p.x * 1.25 - p.y * 0.85 + t * 0.52);",
        "  h += 0.05 * sin(p.x * 2.6 + p.y * 2.05 - t * 0.78);",
        "  return h;",
        "}",
        "vec3 toCamera(vec3 w) {",
        "  vec3 p = vec3(w.x, w.y - CAM_H, w.z);",
        "  float c = cos(uPitch);",
        "  float s = sin(uPitch);",
        "  return vec3(p.x, p.y * c + p.z * s, -p.y * s + p.z * c);",
        "}",
        "void main() {",
        "  float z = mix(1.25, 10.0, pow(aGrid.y, 1.55));",
        "  float x = aGrid.x * (0.9 + z * 0.7) * uAspect;",
        "  float h = terrain(vec2(x, z), uTime) * uIntro;",
        "  vec3 cam = toCamera(vec3(x, h, z));",
        "  vec2 ndc = vec2(cam.x * FOCAL / uAspect, cam.y * FOCAL) / cam.z;",
        "  float d = length((ndc - uPointer) * vec2(uAspect, 1.0));",
        "  float influence = uPointerAmp * exp(-d * 2.8);",
        "  h += influence * (0.16 * sin(d * 15.0 - uTime * 4.2) + 0.10);",
        "  cam = toCamera(vec3(x, h, z));",
        "  gl_Position = vec4(cam.x * FOCAL / uAspect, cam.y * FOCAL, 0.0, cam.z);",
        "  float crest = smoothstep(-0.22, 0.34, h);",
        "  float band = mod(uTime * 1.3, 15.0) - 1.5;",
        "  float pulse = exp(-pow((z - band) * 1.4, 2.0));",
        "  float spark = pow(0.5 + 0.5 * sin(uTime * (0.6 + aSeed * 1.4) + aSeed * 62.0), 28.0);",
        "  float fog = 1.0 - smoothstep(4.5, 10.0, z);",
        "  float nearFade = smoothstep(1.25, 2.2, z);",
        "  float edge = 1.0 - smoothstep(0.78, 1.0, abs(aGrid.x));",
        "  float reveal = smoothstep(0.0, 1.6, uIntro * 12.5 - z + 1.0);",
        "  vec3 deep = vec3(0.07, 0.42, 0.47);",
        "  vec3 bright = vec3(0.41, 0.87, 0.86);",
        "  vColor = mix(deep, bright, clamp(crest * 0.75 + pulse + spark + influence * 0.6, 0.0, 1.0));",
        "  vAlpha = 1.35 * (0.42 + 0.5 * crest + 0.9 * pulse + 0.7 * spark + 0.6 * influence) * fog * nearFade * edge * reveal;",
        "  gl_PointSize = max(1.0, uSize * uPixelRatio * (1.0 + 0.7 * pulse + spark + influence) / cam.z);",
        "}"
    ].join("\n");

    const MATRIX_GRID_VERTEX = [
        "attribute vec2 aGrid;",
        "attribute float aSeed;",
        "uniform float uTime;",
        "uniform float uAspect;",
        "uniform vec2 uPointer;",
        "uniform float uPointerAmp;",
        "uniform float uPixelRatio;",
        "uniform float uSize;",
        "uniform float uIntro;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "void main() {",
        "  vec2 ndc = aGrid * 2.0 - 1.0;",
        "  vec2 p = vec2(ndc.x * uAspect, ndc.y);",
        "  float w = sin(p.x * 1.6 + uTime * 0.42) * cos(p.y * 2.3 - uTime * 0.3);",
        "  w += 0.55 * sin((p.x * 0.8 + p.y) * 3.4 - uTime * 0.75);",
        "  float field = smoothstep(0.15, 1.3, w);",
        "  float lane = p.x * 0.82 + p.y * 0.57;",
        "  float reach = uAspect + 1.6;",
        "  float sweep = mod(uTime * 0.32, 2.0 * reach) - reach;",
        "  float scan = exp(-pow((lane - sweep) * 3.2, 2.0));",
        "  float d = length((ndc - uPointer) * vec2(uAspect, 1.0));",
        "  float glow = uPointerAmp * exp(-d * 3.6);",
        "  float ring = uPointerAmp * exp(-d * 1.8) * pow(0.5 + 0.5 * sin(d * 24.0 - uTime * 5.0), 8.0);",
        "  float spark = pow(0.5 + 0.5 * sin(uTime * (0.5 + aSeed) + aSeed * 50.0), 40.0);",
        "  float reveal = smoothstep(0.0, 0.35, uIntro * 2.4 - length(p) / max(uAspect, 1.0));",
        "  float energy = clamp(field * 0.8 + scan + glow + ring + spark, 0.0, 1.0);",
        "  vColor = mix(vec3(0.07, 0.42, 0.47), vec3(0.45, 0.9, 0.88), energy);",
        "  vAlpha = (0.16 + 0.8 * field + 0.9 * scan + 1.0 * glow + 0.6 * ring + 0.8 * spark) * reveal;",
        "  gl_Position = vec4(ndc, 0.0, 1.0);",
        "  gl_PointSize = uSize * uPixelRatio * (0.75 + 0.35 * field + 0.6 * glow + 0.3 * ring);",
        "}"
    ].join("\n");

    const MATRIX_FRAGMENT = [
        "precision mediump float;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "void main() {",
        "  float d = length(gl_PointCoord - 0.5);",
        "  float a = smoothstep(0.5, 0.1, d) * vAlpha;",
        "  if (a < 0.004) discard;",
        "  gl_FragColor = vec4(vColor * a, a);",
        "}"
    ].join("\n");

    function createMatrixField(canvas) {
        const mode = canvas.dataset.matrixMode === "grid" ? "grid" : "horizon";
        const section = canvas.parentElement;
        const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
        if (!gl) {
            section.classList.add("wm-matrix-fallback");
            return null;
        }

        function compile(type, source) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
        }

        const vertexShader = compile(gl.VERTEX_SHADER, mode === "grid" ? MATRIX_GRID_VERTEX : MATRIX_HORIZON_VERTEX);
        const fragmentShader = compile(gl.FRAGMENT_SHADER, MATRIX_FRAGMENT);
        const program = gl.createProgram();
        if (vertexShader && fragmentShader) {
            gl.attachShader(program, vertexShader);
            gl.attachShader(program, fragmentShader);
            gl.linkProgram(program);
        }
        if (!vertexShader || !fragmentShader || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
            section.classList.add("wm-matrix-fallback");
            return null;
        }
        gl.useProgram(program);

        const uniforms = {};
        ["uTime", "uAspect", "uPointer", "uPointerAmp", "uPitch", "uPixelRatio", "uSize", "uIntro"].forEach(function (name) {
            uniforms[name] = gl.getUniformLocation(program, name);
        });
        const aGrid = gl.getAttribLocation(program, "aGrid");
        const aSeed = gl.getAttribLocation(program, "aSeed");
        const buffer = gl.createBuffer();
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const preloader = mode === "horizon" ? document.querySelector(".mil-preloader") : null;
        const pointer = { x: 0, y: -0.4, tx: 0, ty: -0.4, amp: 0, targetAmp: 0 };
        let pointCount = 0;
        let gridKey = "";
        let width = 0;
        let height = 0;
        let pixelRatio = 1;
        let pitch = 0.15;
        let inView = false;
        let frame = 0;
        let lastTime = 0;
        let elapsed = 12;
        let introStart = 0;
        let intro = reduceMotion ? 1 : 0;

        function buildGrid() {
            const compact = width < 768;
            let cols;
            let rows;
            if (mode === "grid") {
                const spacing = compact ? 15 : 19;
                cols = Math.ceil(width / spacing);
                rows = Math.ceil(height / spacing);
            } else {
                cols = compact ? 110 : 240;
                rows = compact ? 72 : 110;
            }
            const key = cols + "x" + rows;
            if (key === gridKey) return;
            gridKey = key;
            const data = new Float32Array(cols * rows * 3);
            let k = 0;
            for (let j = 0; j < rows; j++) {
                for (let i = 0; i < cols; i++) {
                    const seed = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
                    data[k++] = mode === "grid" ? (i + 0.5) / cols : (i / (cols - 1)) * 2 - 1;
                    data[k++] = mode === "grid" ? (j + 0.5) / rows : j / (rows - 1);
                    data[k++] = seed - Math.floor(seed);
                }
            }
            pointCount = cols * rows;
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(aGrid);
            gl.vertexAttribPointer(aGrid, 2, gl.FLOAT, false, 12, 0);
            gl.enableVertexAttribArray(aSeed);
            gl.vertexAttribPointer(aSeed, 1, gl.FLOAT, false, 12, 8);
        }

        function resize() {
            const bounds = section.getBoundingClientRect();
            width = Math.max(1, bounds.width);
            height = Math.max(1, bounds.height);
            pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            gl.viewport(0, 0, canvas.width, canvas.height);
            buildGrid();
        }

        function updatePitch() {
            if (mode !== "horizon") return;
            const bounds = section.getBoundingClientRect();
            const viewport = window.innerHeight || 1;
            const progress = Math.min(1, Math.max(0, (viewport - bounds.top) / (viewport + bounds.height)));
            pitch = 0.15 + (progress - 0.5) * 0.12;
        }

        function draw() {
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE);
            gl.uniform1f(uniforms.uTime, elapsed);
            gl.uniform1f(uniforms.uAspect, width / height);
            gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
            gl.uniform1f(uniforms.uPointerAmp, pointer.amp);
            gl.uniform1f(uniforms.uPitch, pitch);
            gl.uniform1f(uniforms.uPixelRatio, pixelRatio);
            gl.uniform1f(uniforms.uIntro, intro);
            gl.uniform1f(uniforms.uSize, mode === "grid" ? (width < 768 ? 2.8 : 3.3) : (width < 768 ? 4.4 : 5.6));
            gl.drawArrays(gl.POINTS, 0, pointCount);
        }

        function preloaderCovering() {
            if (!preloader || preloader.classList.contains("mil-hidden")) return false;
            return parseFloat(getComputedStyle(preloader).opacity) > 0.35;
        }

        function tick(now) {
            frame = 0;
            if (!inView || document.hidden) return;
            const delta = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
            lastTime = now;
            elapsed += delta;
            if (intro < 1) {
                if (!introStart && !preloaderCovering()) introStart = now;
                if (introStart) {
                    const progress = Math.min(1, (now - introStart) / 2600);
                    intro = 1 - Math.pow(1 - progress, 3);
                }
            }
            const ease = 1 - Math.pow(0.001, delta);
            pointer.x += (pointer.tx - pointer.x) * ease;
            pointer.y += (pointer.ty - pointer.y) * ease;
            pointer.amp += (pointer.targetAmp - pointer.amp) * (1 - Math.pow(0.02, delta));
            updatePitch();
            draw();
            frame = requestAnimationFrame(tick);
        }

        function start() {
            if (reduceMotion) {
                updatePitch();
                draw();
                return;
            }
            if (!frame && inView && !document.hidden) {
                lastTime = 0;
                frame = requestAnimationFrame(tick);
            }
        }

        function onPointerMove(event) {
            const bounds = section.getBoundingClientRect();
            pointer.tx = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
            pointer.ty = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
            pointer.targetAmp = 1;
        }

        function onPointerLeave() {
            pointer.targetAmp = 0;
        }

        function onResize() {
            resize();
            if (reduceMotion || !frame) draw();
        }

        resize();
        section.classList.add("wm-matrix-ready");

        const observer = new IntersectionObserver(function (entries) {
            inView = entries[0].isIntersecting;
            if (inView) start();
        }, { rootMargin: "120px 0px" });
        observer.observe(section);

        if (!reduceMotion) {
            section.addEventListener("pointermove", onPointerMove, { passive: true });
            section.addEventListener("pointerleave", onPointerLeave);
        }
        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", start);

        return function () {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            observer.disconnect();
            section.removeEventListener("pointermove", onPointerMove);
            section.removeEventListener("pointerleave", onPointerLeave);
            window.removeEventListener("resize", onResize);
            document.removeEventListener("visibilitychange", start);
            const lose = gl.getExtension("WEBGL_lose_context");
            if (lose) lose.loseContext();
        };
    }

    function initMatrixFields() {
        while (matrixFieldCleanups.length) matrixFieldCleanups.pop()();
        document.querySelectorAll("canvas.wm-matrix-field").forEach(function (canvas) {
            const cleanup = createMatrixField(canvas);
            if (cleanup) matrixFieldCleanups.push(cleanup);
        });
    }

    initMatrixFields();

    let motionStoryTimeline = null;

    function initMotionStory() {
        if (motionStoryTimeline) {
            motionStoryTimeline.scrollTrigger?.kill();
            motionStoryTimeline.kill();
            motionStoryTimeline = null;
        }

        const story = document.querySelector("[data-motion-story]");
        if (!story || !window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const steps = Array.from(story.querySelectorAll(".wm-story-step"));
        const progressLine = story.querySelector(".wm-story-progress");
        if (!steps.length || !progressLine) return;

        gsap.set(steps, { autoAlpha: 0, y: 18 });
        story.style.setProperty("--wm-story-progress", "0");
        story.dataset.motionReady = "true";

        motionStoryTimeline = gsap.timeline({
            scrollTrigger: {
                trigger: story,
                start: "top 78%",
                end: "bottom 48%",
                scrub: 0.6,
                invalidateOnRefresh: true
            },
            onUpdate: function () {
                const timelineProgress = this.progress();
                story.style.setProperty("--wm-story-progress", timelineProgress.toFixed(3));
                const activeIndex = Math.min(steps.length - 1, Math.floor(timelineProgress * steps.length));
                steps.forEach(function (step, index) {
                    step.classList.toggle("is-current", index === activeIndex);
                    step.classList.toggle("is-complete", index < activeIndex);
                    if (index === activeIndex) step.setAttribute("aria-current", "step");
                    else step.removeAttribute("aria-current");
                });
            }
        });

        motionStoryTimeline.to(steps, { autoAlpha: 1, y: 0, duration: 0.32, stagger: 0.19, ease: "power2.out" }, 0.04);
    }

    /***************************

    reveal motion (site-wide)
    Eased, staggered, play-once reveals. Re-run after every swup page swap.

    ***************************/
    /***************************

    adaptive frame
    The fixed logo/menu and back-to-top read the surface behind them and
    switch ink so they stay legible over light and dark sections alike.

    ***************************/
    const wmFrameSkip = ".mil-frame, .mil-menu-frame, .mil-progress-track, .mil-preloader, .mil-curtain, #chatbot-container";

    function wmSurfaceIsDark(x, y) {
        const stack = document.elementsFromPoint(x, y);
        const hit = stack.find(function (el) { return !el.closest(wmFrameSkip); });
        let node = hit;
        while (node && node !== document.documentElement) {
            if (node.tagName === "IMG" || node.tagName === "VIDEO") return true;
            const match = getComputedStyle(node).backgroundColor.match(/rgba?\(([^)]+)\)/);
            if (match) {
                const c = match[1].split(",").map(parseFloat);
                if (c.length < 4 || c[3] > 0.5) return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) < 140;
            }
            node = node.parentElement;
        }
        return false;
    }

    let wmFrameQueued = false;

    function updateAdaptiveFrame() {
        wmFrameQueued = false;
        const frame = document.querySelector(".mil-frame");
        if (!frame || !window.matchMedia("(min-width: 1201px)").matches) return;
        const logo = frame.querySelector(".mil-frame-top .mil-logo, .mil-frame-top .mil-logo-contact");
        const btt = frame.querySelector(".mil-back-to-top .mil-link");
        if (logo) {
            const r = logo.getBoundingClientRect();
            frame.classList.toggle("wm-frame-on-light", !wmSurfaceIsDark(r.left + r.width / 2, r.top + r.height / 2));
        }
        if (btt) {
            const r = btt.getBoundingClientRect();
            frame.classList.toggle("wm-frame-on-dark", wmSurfaceIsDark(r.left + r.width / 2, r.top + r.height / 2));
        }
    }

    function queueAdaptiveFrame() {
        if (wmFrameQueued) return;
        wmFrameQueued = true;
        requestAnimationFrame(updateAdaptiveFrame);
    }

    window.addEventListener("scroll", queueAdaptiveFrame, { passive: true });
    window.addEventListener("resize", queueAdaptiveFrame);
    window.addEventListener("load", queueAdaptiveFrame);
    document.addEventListener("wm:page-context-change", function () { setTimeout(queueAdaptiveFrame, 60); });

    let revealTriggers = [];

    function initRevealMotion() {
        revealTriggers.forEach(function (trigger) { trigger.kill(); });
        revealTriggers = [];
        queueAdaptiveFrame();

        const items = gsap.utils.toArray(".mil-up");
        const centre = document.querySelector(".wm-centre");
        const cards = gsap.utils.toArray(".business_section_card");
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            gsap.set(items.concat(cards), { clearProps: "opacity,visibility,transform" });
            return;
        }

        // Anything already scrolled past (e.g. restored scroll position) stays visible.
        const passed = items.filter(function (el) { return el.getBoundingClientRect().bottom < 0; });
        const pending = items.filter(function (el) { return passed.indexOf(el) === -1; });
        gsap.set(passed, { autoAlpha: 1, y: 0 });
        gsap.set(pending, { autoAlpha: 0, y: 44 });

        revealTriggers = revealTriggers.concat(ScrollTrigger.batch(pending, {
            start: "top 92%",
            once: true,
            interval: 0.1,
            batchMax: 6,
            onEnter: function (batch) {
                gsap.to(batch, {
                    autoAlpha: 1,
                    y: 0,
                    scale: 1,
                    duration: 1.15,
                    ease: "expo.out",
                    stagger: 0.09,
                    overwrite: "auto"
                });
            }
        }));

        // WMAIIC band: seams draw in, wordmark wipes on, copy and CTA follow.
        if (centre) {
            const q = gsap.utils.selector(centre);
            const seams = q(".wm-centre-bar, .wm-centre-partners");
            const mark = q(".wm-centre-mark");
            const lines = q(".wm-centre-feature h2, .wm-centre-details p");
            const action = q(".wm-centre-action");
            const strip = q(".wm-pls-label, .wm-pls-window");

            gsap.set(seams, { "--wmc-seam": 0 });
            gsap.set(mark, { clipPath: "inset(0 100% 0 0)" });
            gsap.set(lines, { autoAlpha: 0, y: 28 });
            gsap.set(action, { autoAlpha: 0, y: 18, scale: 0.96 });
            gsap.set(strip, { autoAlpha: 0, y: 14 });

            const centreTl = gsap.timeline({
                defaults: { ease: "expo.out", duration: 1.2 },
                scrollTrigger: { trigger: centre, start: "top 80%", once: true }
            });

            centreTl
                .to(seams, { "--wmc-seam": 1, duration: 1.6, ease: "power3.inOut", stagger: 0.25 }, 0)
                .to(mark, { clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "power4.inOut", clearProps: "clipPath" }, 0.15)
                .to(lines, { autoAlpha: 1, y: 0, stagger: 0.12 }, 0.45)
                .to(action, { autoAlpha: 1, y: 0, scale: 1, clearProps: "transform" }, 0.7)
                .to(strip, { autoAlpha: 1, y: 0, stagger: 0.1 }, 0.85);

            revealTriggers.push(centreTl.scrollTrigger);
        }

        // Product cards rise in sequence while their photos settle from a slight zoom.
        if (cards.length) {
            const photos = cards.map(function (card) { return card.querySelector("img"); }).filter(Boolean);
            gsap.set(cards, { autoAlpha: 0, y: 64 });
            gsap.set(photos, { scale: 1.16 });

            revealTriggers.push(ScrollTrigger.create({
                trigger: cards[0].parentElement,
                start: "top 85%",
                once: true,
                onEnter: function () {
                    gsap.to(cards, { autoAlpha: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, clearProps: "opacity,visibility,transform" });
                    gsap.to(photos, { scale: 1, duration: 1.8, ease: "expo.out", stagger: 0.1, clearProps: "transform" });
                }
            }));
        }
    }

    /***************************

    swup

    ***************************/
    const options = {
        containers: ['#swupMain', '#swupMenu'],
        animateHistoryBrowsing: true,
        linkSelector: 'a:not([data-no-swup])',
        animationSelector: '[class="mil-main-transition"]'
    };
    const swup = new Swup(options);

    /***************************

    register gsap plugins

    ***************************/
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    initMotionStory();
    /***************************

    color variables

    ***************************/

    var accent = 'rgba(255, 152, 0, 1)';
    var dark = '#000';
    var light = '#fff';

    /***************************

    preloader
    
    ***************************/

    var timeline = gsap.timeline();

    timeline.to(".mil-preloader-animation", {
        opacity: 1,
    });

    timeline.fromTo(
        ".mil-animation-1 .mil-h3", {
            y: "30px",
            opacity: 0
        }, {
            y: "0px",
            opacity: 1,
            stagger: 0.4
        },
    );

    timeline.to(".mil-animation-1 .mil-h3", {
        opacity: 0,
        y: '-30',
    }, "+=.3");

    timeline.fromTo(".mil-reveal-box", 0.1, {
        opacity: 0,
    }, {
        opacity: 1,
        x: '-30',
    });

    timeline.to(".mil-reveal-box", 0.45, {
        width: "100%",
        x: 0,
    }, "+=.1");
    timeline.to(".mil-reveal-box", {
        right: "0"
    });
    timeline.to(".mil-reveal-box", 0.3, {
        width: "0%"
    });
    timeline.fromTo(".mil-animation-2 .mil-h3", {
        opacity: 0,
    }, {
        opacity: 1,
    }, "-=.5");
    timeline.to(".mil-animation-2 .mil-h3", 0.6, {
        opacity: 0,
        y: '-30'
    }, "+=.5");
    timeline.to(".mil-preloader", 0.8, {
        opacity: 0,
        ease: 'sine',
    }, "+=.2");
    timeline.fromTo(".mil-up", 0.8, {
        opacity: 0,
        y: 40,
        scale: .98,
        ease: 'sine',

    }, {
        y: 0,
        opacity: 1,
        scale: 1,
        onComplete: function () {
            $('.mil-preloader').addClass("mil-hidden");
        },
    }, "-=1");
    /***************************

    anchor scroll

    ***************************/
    $(document).on('click', 'a[href^="#"]', function (event) {
        event.preventDefault();

        var target = $($.attr(this, 'href'));
        var offset = 0;

        if ($(window).width() < 1200) {
            offset = 90;
        }

        $('html, body').animate({
            scrollTop: target.offset().top - offset
        }, 400);
    });
    /***************************

    append

    ***************************/
    $(document).ready(function () {
        $(".mil-arrow").clone().appendTo(".mil-arrow-place");
        $(".mil-dodecahedron").clone().appendTo(".mil-animation");
        $(".mil-lines").clone().appendTo(".mil-lines-place");
        $(".mil-main-menu ul li.mil-active > a").clone().appendTo(".mil-current-page");
    });
    /***************************

    accordion

    ***************************/

    let groups = gsap.utils.toArray(".mil-accordion-group");
    let menus = gsap.utils.toArray(".mil-accordion-menu");
    let menuToggles = groups.map(createAnimation);

    menus.forEach((menu) => {
        menu.addEventListener("click", () => toggleMenu(menu));
    });

    function toggleMenu(clickedMenu) {
        menuToggles.forEach((toggleFn) => toggleFn(clickedMenu));
    }

    function createAnimation(element) {
        let menu = element.querySelector(".mil-accordion-menu");
        let box = element.querySelector(".mil-accordion-content");
        let symbol = element.querySelector(".mil-symbol");
        let minusElement = element.querySelector(".mil-minus");
        let plusElement = element.querySelector(".mil-plus");

        gsap.set(box, {
            height: "auto",
        });

        let animation = gsap
            .timeline()
            .from(box, {
                height: 0,
                duration: 0.4,
                ease: "sine"
            })
            .from(minusElement, {
                duration: 0.4,
                autoAlpha: 0,
                ease: "none",
            }, 0)
            .to(plusElement, {
                duration: 0.4,
                autoAlpha: 0,
                ease: "none",
            }, 0)
            .to(symbol, {
                background: accent,
                ease: "none",
            }, 0)
            .reverse();

        return function (clickedMenu) {
            if (clickedMenu === menu) {
                animation.reversed(!animation.reversed());
            } else {
                animation.reverse();
            }
        };
    }
    /***************************

    back to top

    ***************************/
    const btt = document.querySelector(".mil-back-to-top .mil-link");

    gsap.set(btt, {
        x: -30,
        opacity: 0,
    });

    gsap.to(btt, {
        x: 0,
        opacity: 1,
        ease: 'sine',
        scrollTrigger: {
            trigger: "body",
            start: "top -40%",
            end: "top -40%",
            toggleActions: "play none reverse none"
        }
    });
    /***************************

    cursor

    ***************************/
    const cursor = document.querySelector('.mil-ball');

    gsap.set(cursor, {
        xPercent: -50,
        yPercent: -50,
    });

    document.addEventListener('pointermove', movecursor);

    function movecursor(e) {
        gsap.to(cursor, {
            duration: 0.6,
            ease: 'sine',
            x: e.clientX,
            y: e.clientY,
        });
    }

    $('.mil-drag, .mil-more, .mil-choose').mouseover(function () {
        gsap.to($(cursor), .2, {
            width: 90,
            height: 90,
            opacity: 1,
            ease: 'sine',
        });
    });

    $('.mil-drag, .mil-more, .mil-choose').mouseleave(function () {
        gsap.to($(cursor), .2, {
            width: 20,
            height: 20,
            opacity: .1,
            ease: 'sine',
        });
    });

    $('.mil-accent-cursor').mouseover(function () {
        gsap.to($(cursor), .2, {
            background: accent,
            ease: 'sine',
        });
        $(cursor).addClass('mil-accent');
    });

    $('.mil-accent-cursor').mouseleave(function () {
        gsap.to($(cursor), .2, {
            background: dark,
            ease: 'sine',
        });
        $(cursor).removeClass('mil-accent');
    });

    $('.mil-drag').mouseover(function () {
        gsap.to($('.mil-ball .mil-icon-1'), .2, {
            scale: '1',
            ease: 'sine',
        });
    });

    $('.mil-drag').mouseleave(function () {
        gsap.to($('.mil-ball .mil-icon-1'), .2, {
            scale: '0',
            ease: 'sine',
        });
    });

    $('.mil-more').mouseover(function () {
        gsap.to($('.mil-ball .mil-more-text'), .2, {
            scale: '1',
            ease: 'sine',
        });
    });

    $('.mil-more').mouseleave(function () {
        gsap.to($('.mil-ball .mil-more-text'), .2, {
            scale: '0',
            ease: 'sine',
        });
    });

    $('.mil-choose').mouseover(function () {
        gsap.to($('.mil-ball .mil-choose-text'), .2, {
            scale: '1',
            ease: 'sine',
        });
    });

    $('.mil-choose').mouseleave(function () {
        gsap.to($('.mil-ball .mil-choose-text'), .2, {
            scale: '0',
            ease: 'sine',
        });
    });

    $('a:not(".mil-choose , .mil-more , .mil-drag , .mil-accent-cursor"), input , textarea, .mil-accordion-menu').mouseover(function () {
        gsap.to($(cursor), .2, {
            scale: 0,
            ease: 'sine',
        });
        gsap.to($('.mil-ball svg'), .2, {
            scale: 0,
        });
    });

    $('a:not(".mil-choose , .mil-more , .mil-drag , .mil-accent-cursor"), input, textarea, .mil-accordion-menu').mouseleave(function () {
        gsap.to($(cursor), .2, {
            scale: 1,
            ease: 'sine',
        });

        gsap.to($('.mil-ball svg'), .2, {
            scale: 1,
        });
    });

    $('body').mousedown(function () {
        gsap.to($(cursor), .2, {
            scale: .1,
            ease: 'sine',
        });
    });
    $('body').mouseup(function () {
        gsap.to($(cursor), .2, {
            scale: 1,
            ease: 'sine',
        });
    });
    /***************************

     menu

    ***************************/
    $('.mil-menu-btn').on("click", function () {
        $('.mil-menu-btn').toggleClass('mil-active');
        $('.mil-menu').toggleClass('mil-active');
        $('.mil-menu-frame').toggleClass('mil-active');
    });
    /***************************

    main menu

    ***************************/
    $('.mil-has-children a').on('click', function () {
        $('.mil-has-children ul').removeClass('mil-active');
        $('.mil-has-children a').removeClass('mil-active');
        $(this).toggleClass('mil-active');
        $(this).next().toggleClass('mil-active');
    });
    /***************************

    progressbar

    ***************************/
    gsap.to('.mil-progress', {
        height: '100%',
        ease: 'sine',
        scrollTrigger: {
            scrub: 0.3
        }
    });
    /***************************

    scroll animations

    ***************************/

    initRevealMotion();

    const scaleImage = document.querySelectorAll(".mil-scale");

    scaleImage.forEach((section) => {
        var value1 = $(section).data("value-1");
        var value2 = $(section).data("value-2");
        gsap.fromTo(section, {
            ease: 'sine',
            scale: value1,

        }, {
            scale: value2,
            scrollTrigger: {
                trigger: section,
                scrub: 0.8,
                toggleActions: 'play none none reverse',
            }
        });
    });

    const parallaxImage = document.querySelectorAll(".mil-parallax");


    if ($(window).width() > 960) {
        parallaxImage.forEach((section) => {
            var value1 = $(section).data("value-1");
            var value2 = $(section).data("value-2");
            gsap.fromTo(section, {
                ease: 'sine',
                y: value1,

            }, {
                y: value2,
                scrollTrigger: {
                    trigger: section,
                    scrub: 0.8,
                    toggleActions: 'play none none reverse',
                }
            });
        });
    }

    const rotate = document.querySelectorAll(".mil-rotate");

    rotate.forEach((section) => {
        var value = $(section).data("value");
        gsap.fromTo(section, {
            ease: 'sine',
            rotate: 0,

        }, {
            rotate: value,
            scrollTrigger: {
                trigger: section,
                scrub: 0.8,
                toggleActions: 'play none none reverse',
            }
        });
    });
    /***************************

    fancybox

    ***************************/
    $('[data-fancybox="gallery"]').fancybox({
        buttons: [
            "slideShow",
            "zoom",
            "fullScreen",
            "close"
          ],
        loop: false,
        protect: true
    });
    $.fancybox.defaults.hash = false;
    /***************************

    reviews slider

    ***************************/

    var menu = ['<div class="mil-custom-dot mil-slide-1"></div>', '<div class="mil-custom-dot mil-slide-2"></div>', '<div class="mil-custom-dot mil-slide-3"></div>', '<div class="mil-custom-dot mil-slide-4"></div>', '<div class="mil-custom-dot mil-slide-5"></div>', '<div class="mil-custom-dot mil-slide-6"></div>', '<div class="mil-custom-dot mil-slide-7"></div>']
    var mySwiper = new Swiper('.mil-reviews-slider', {
        // If we need pagination
        pagination: {
            el: '.mil-revi-pagination',
            clickable: true,
            renderBullet: function (index, className) {
                return '<span class="' + className + '">' + (menu[index]) + '</span>';
            },
        },
        speed: 800,
        effect: 'fade',
        parallax: true,
        navigation: {
            nextEl: '.mil-revi-next',
            prevEl: '.mil-revi-prev',
        },
    })

    /***************************

    infinite slider

    ***************************/
    var swiper = new Swiper('.mil-infinite-show', {
        slidesPerView: 2,
        spaceBetween: 30,
        speed: 5000,
        autoplay: true,
        autoplay: {
            delay: 0,
        },
        loop: true,
        freeMode: true,
        breakpoints: {
            992: {
                slidesPerView: 4,
            },
        },
    });

    /***************************

    portfolio slider

    ***************************/
    var swiper = new Swiper('.mil-portfolio-slider', {
        slidesPerView: 1,
        spaceBetween: 0,
        speed: 800,
        parallax: true,
        mousewheel: {
            enable: true
        },
        navigation: {
            nextEl: '.mil-portfolio-next',
            prevEl: '.mil-portfolio-prev',
        },
        pagination: {
            el: '.swiper-portfolio-pagination',
            type: 'fraction',
        },
    });
    /***************************

    1 item slider

    ***************************/
    var swiper = new Swiper('.mil-1-slider', {
        slidesPerView: 1,
        spaceBetween: 30,
        speed: 800,
        parallax: true,
        navigation: {
            nextEl: '.mil-portfolio-next',
            prevEl: '.mil-portfolio-prev',
        },
        pagination: {
            el: '.swiper-portfolio-pagination',
            type: 'fraction',
        },
    });
    /***************************

    2 item slider

    ***************************/
    var swiper = new Swiper('.mil-2-slider', {
        slidesPerView: 1,
        spaceBetween: 30,
        speed: 800,
        parallax: true,
        navigation: {
            nextEl: '.mil-portfolio-next',
            prevEl: '.mil-portfolio-prev',
        },
        pagination: {
            el: '.swiper-portfolio-pagination',
            type: 'fraction',
        },
        breakpoints: {
            992: {
                slidesPerView: 2,
            },
        },
    });

    /*----------------------------------------------------------
    ------------------------------------------------------------

    REINIT

    ------------------------------------------------------------
    ----------------------------------------------------------*/
    document.addEventListener("swup:contentReplaced", function () {

        initInteractiveNetworks();
        initMatrixFields();
        initMotionStory();
        document.dispatchEvent(new Event("wm:page-context-change"));

        $('html, body').animate({
            scrollTop: 0,
        }, 0);

        gsap.to('.mil-progress', {
            height: 0,
            ease: 'sine',
            onComplete: () => {
                ScrollTrigger.refresh()
            },
        });
        /***************************

         menu

        ***************************/
        $('.mil-menu-btn').removeClass('mil-active');
        $('.mil-menu').removeClass('mil-active');
        $('.mil-menu-frame').removeClass('mil-active');
        /***************************

        append

        ***************************/
        $(document).ready(function () {
            $(".mil-arrow-place .mil-arrow, .mil-animation .mil-dodecahedron, .mil-current-page a").remove();
            $(".mil-arrow").clone().appendTo(".mil-arrow-place");
            $(".mil-dodecahedron").clone().appendTo(".mil-animation");
            $(".mil-lines").clone().appendTo(".mil-lines-place");
            $(".mil-main-menu ul li.mil-active > a").clone().appendTo(".mil-current-page");
        });
        /***************************

        accordion

        ***************************/

        let groups = gsap.utils.toArray(".mil-accordion-group");
        let menus = gsap.utils.toArray(".mil-accordion-menu");
        let menuToggles = groups.map(createAnimation);

        menus.forEach((menu) => {
            menu.addEventListener("click", () => toggleMenu(menu));
        });

        function toggleMenu(clickedMenu) {
            menuToggles.forEach((toggleFn) => toggleFn(clickedMenu));
        }

        function createAnimation(element) {
            let menu = element.querySelector(".mil-accordion-menu");
            let box = element.querySelector(".mil-accordion-content");
            let symbol = element.querySelector(".mil-symbol");
            let minusElement = element.querySelector(".mil-minus");
            let plusElement = element.querySelector(".mil-plus");

            gsap.set(box, {
                height: "auto",
            });

            let animation = gsap
                .timeline()
                .from(box, {
                    height: 0,
                    duration: 0.4,
                    ease: "sine"
                })
                .from(minusElement, {
                    duration: 0.4,
                    autoAlpha: 0,
                    ease: "none",
                }, 0)
                .to(plusElement, {
                    duration: 0.4,
                    autoAlpha: 0,
                    ease: "none",
                }, 0)
                .to(symbol, {
                    background: accent,
                    ease: "none",
                }, 0)
                .reverse();

            return function (clickedMenu) {
                if (clickedMenu === menu) {
                    animation.reversed(!animation.reversed());
                } else {
                    animation.reverse();
                }
            };
        }

        /***************************

        cursor

        ***************************/

        $('.mil-drag, .mil-more, .mil-choose').mouseover(function () {
            gsap.to($(cursor), .2, {
                width: 90,
                height: 90,
                opacity: 1,
                ease: 'sine',
            });
        });

        $('.mil-drag, .mil-more, .mil-choose').mouseleave(function () {
            gsap.to($(cursor), .2, {
                width: 20,
                height: 20,
                opacity: .1,
                ease: 'sine',
            });
        });

        $('.mil-accent-cursor').mouseover(function () {
            gsap.to($(cursor), .2, {
                background: accent,
                ease: 'sine',
            });
            $(cursor).addClass('mil-accent');
        });

        $('.mil-accent-cursor').mouseleave(function () {
            gsap.to($(cursor), .2, {
                background: dark,
                ease: 'sine',
            });
            $(cursor).removeClass('mil-accent');
        });

        $('.mil-drag').mouseover(function () {
            gsap.to($('.mil-ball .mil-icon-1'), .2, {
                scale: '1',
                ease: 'sine',
            });
        });

        $('.mil-drag').mouseleave(function () {
            gsap.to($('.mil-ball .mil-icon-1'), .2, {
                scale: '0',
                ease: 'sine',
            });
        });

        $('.mil-more').mouseover(function () {
            gsap.to($('.mil-ball .mil-more-text'), .2, {
                scale: '1',
                ease: 'sine',
            });
        });

        $('.mil-more').mouseleave(function () {
            gsap.to($('.mil-ball .mil-more-text'), .2, {
                scale: '0',
                ease: 'sine',
            });
        });

        $('.mil-choose').mouseover(function () {
            gsap.to($('.mil-ball .mil-choose-text'), .2, {
                scale: '1',
                ease: 'sine',
            });
        });

        $('.mil-choose').mouseleave(function () {
            gsap.to($('.mil-ball .mil-choose-text'), .2, {
                scale: '0',
                ease: 'sine',
            });
        });

        $('a:not(".mil-choose , .mil-more , .mil-drag , .mil-accent-cursor"), input , textarea, .mil-accordion-menu').mouseover(function () {
            gsap.to($(cursor), .2, {
                scale: 0,
                ease: 'sine',
            });
            gsap.to($('.mil-ball svg'), .2, {
                scale: 0,
            });
        });

        $('a:not(".mil-choose , .mil-more , .mil-drag , .mil-accent-cursor"), input, textarea, .mil-accordion-menu').mouseleave(function () {
            gsap.to($(cursor), .2, {
                scale: 1,
                ease: 'sine',
            });

            gsap.to($('.mil-ball svg'), .2, {
                scale: 1,
            });
        });

        $('body').mousedown(function () {
            gsap.to($(cursor), .2, {
                scale: .1,
                ease: 'sine',
            });
        });
        $('body').mouseup(function () {
            gsap.to($(cursor), .2, {
                scale: 1,
                ease: 'sine',
            });
        });
        /***************************

        main menu

        ***************************/
        $('.mil-has-children a').on('click', function () {
            $('.mil-has-children ul').removeClass('mil-active');
            $('.mil-has-children a').removeClass('mil-active');
            $(this).toggleClass('mil-active');
            $(this).next().toggleClass('mil-active');
        });
        /***************************

        scroll animations

        ***************************/

        initRevealMotion();

        const scaleImage = document.querySelectorAll(".mil-scale");

        scaleImage.forEach((section) => {
            var value1 = $(section).data("value-1");
            var value2 = $(section).data("value-2");
            gsap.fromTo(section, {
                ease: 'sine',
                scale: value1,

            }, {
                scale: value2,
                scrollTrigger: {
                    trigger: section,
                    scrub: 0.8,
                    toggleActions: 'play none none reverse',
                }
            });
        });

        const parallaxImage = document.querySelectorAll(".mil-parallax");


        if ($(window).width() > 960) {
            parallaxImage.forEach((section) => {
                var value1 = $(section).data("value-1");
                var value2 = $(section).data("value-2");
                gsap.fromTo(section, {
                    ease: 'sine',
                    y: value1,

                }, {
                    y: value2,
                    scrollTrigger: {
                        trigger: section,
                        scrub: 0.8,
                        toggleActions: 'play none none reverse',
                    }
                });
            });
        }

        const rotate = document.querySelectorAll(".mil-rotate");

        rotate.forEach((section) => {
            var value = $(section).data("value");
            gsap.fromTo(section, {
                ease: 'sine',
                rotate: 0,

            }, {
                rotate: value,
                scrollTrigger: {
                    trigger: section,
                    scrub: 0.8,
                    toggleActions: 'play none none reverse',
                }
            });
        });
        /***************************

        fancybox

        ***************************/
        $('[data-fancybox="gallery"]').fancybox({
            buttons: [
            "slideShow",
            "zoom",
            "fullScreen",
            "close"
          ],
            loop: false,
            protect: true
        });
        $.fancybox.defaults.hash = false;
        /***************************

        reviews slider

        ***************************/

        var menu = ['<div class="mil-custom-dot mil-slide-1"></div>', '<div class="mil-custom-dot mil-slide-2"></div>', '<div class="mil-custom-dot mil-slide-3"></div>', '<div class="mil-custom-dot mil-slide-4"></div>', '<div class="mil-custom-dot mil-slide-5"></div>', '<div class="mil-custom-dot mil-slide-6"></div>', '<div class="mil-custom-dot mil-slide-7"></div>']
        var mySwiper = new Swiper('.mil-reviews-slider', {
            // If we need pagination
            pagination: {
                el: '.mil-revi-pagination',
                clickable: true,
                renderBullet: function (index, className) {
                    return '<span class="' + className + '">' + (menu[index]) + '</span>';
                },
            },
            speed: 800,
            effect: 'fade',
            parallax: true,
            navigation: {
                nextEl: '.mil-revi-next',
                prevEl: '.mil-revi-prev',
            },
        })

        /***************************

        infinite slider

        ***************************/
        var swiper = new Swiper('.mil-infinite-show', {
            slidesPerView: 2,
            spaceBetween: 30,
            speed: 5000,
            autoplay: true,
            autoplay: {
                delay: 0,
            },
            loop: true,
            freeMode: true,
            breakpoints: {
                992: {
                    slidesPerView: 4,
                },
            },
        });

        /***************************

        portfolio slider

        ***************************/
        var swiper = new Swiper('.mil-portfolio-slider', {
            slidesPerView: 1,
            spaceBetween: 0,
            speed: 800,
            parallax: true,
            mousewheel: {
                enable: true
            },
            navigation: {
                nextEl: '.mil-portfolio-next',
                prevEl: '.mil-portfolio-prev',
            },
            pagination: {
                el: '.swiper-portfolio-pagination',
                type: 'fraction',
            },
        });
        /***************************

        1 item slider

        ***************************/
        var swiper = new Swiper('.mil-1-slider', {
            slidesPerView: 1,
            spaceBetween: 30,
            speed: 800,
            parallax: true,
            navigation: {
                nextEl: '.mil-portfolio-next',
                prevEl: '.mil-portfolio-prev',
            },
            pagination: {
                el: '.swiper-portfolio-pagination',
                type: 'fraction',
            },
        });
        /***************************

        2 item slider

        ***************************/
        var swiper = new Swiper('.mil-2-slider', {
            slidesPerView: 1,
            spaceBetween: 30,
            speed: 800,
            parallax: true,
            navigation: {
                nextEl: '.mil-portfolio-next',
                prevEl: '.mil-portfolio-prev',
            },
            pagination: {
                el: '.swiper-portfolio-pagination',
                type: 'fraction',
            },
            breakpoints: {
                992: {
                    slidesPerView: 2,
                },
            },
        });

    });

});
