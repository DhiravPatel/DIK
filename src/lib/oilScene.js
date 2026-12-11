// The hero's oil drop, drawn live on the GPU.
//
// There is no 3D model. The shape is a "signed distance" formula (how far is this
// point from the oil?) and one fragment shader walks a ray from the camera through
// every pixel until it touches the surface, then lights it like a studio product
// shot: glossy black oil that reflects a few soft lights and a lime pool below.
// Plain WebGL 1, no library.

const VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;      // canvas size in device pixels
uniform float uTime;    // seconds
uniform vec2 uPointer;  // -1..1, already smoothed
uniform float uScale;   // intro: the drop swells from 0 to 1 (with a little overshoot)
uniform float uAgit;    // intro: extra surface motion, 1 -> 0
uniform float uDrip;    // 0..1 through one drip: swell, let go, fall

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// smooth union: lets two shapes melt into each other like liquid
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// a ball of radius r1 at the origin joined to a ball of radius r2 at height h
float roundCone(vec3 p, float r1, float r2, float h) {
  vec2 q = vec2(length(p.xz), p.y);
  float b = (r1 - r2) / h;
  float a = sqrt(1.0 - b * b);
  float k = dot(q, vec2(-b, a));
  if (k < 0.0) return length(q) - r1;
  if (k > a * h) return length(q - vec2(0.0, h)) - r2;
  return dot(q, vec2(a, b)) - r1;
}

vec3 satellite(float i) {
  float a = uTime * (0.30 + 0.09 * i) + i * 2.4;
  float r = 0.97 + 0.27 * sin(uTime * 0.41 + i * 1.9);
  float y = -0.30 + 0.42 * sin(uTime * 0.29 + i * 2.6);
  return vec3(r * cos(a), y, r * sin(a));
}

float map(vec3 p) {
  p /= uScale;

  // the drop: a round cone, pinched towards the tip so its flanks curve inwards
  float pinch = 1.0 + 0.42 * smoothstep(-0.25, 0.8, p.y);
  float d = roundCone(vec3(p.x * pinch, p.y + 0.42, p.z * pinch), 0.60, 0.035, 1.22) * 0.7;

  // slow ripples travelling over the surface
  float amp = 0.018 + 0.11 * uAgit;
  d += amp * sin(3.1 * p.x + 1.1 * uTime) * sin(2.7 * p.y - 0.9 * uTime) * sin(2.9 * p.z + 0.7 * uTime);

  // three droplets circling the drop; they fuse with it whenever they come close
  d = smin(d, length(p - satellite(0.0)) - 0.115, 0.22);
  d = smin(d, length(p - satellite(1.0)) - 0.080, 0.20);
  d = smin(d, length(p - satellite(2.0)) - 0.058, 0.18);

  // the drip: swells under the drop, lets go, stretches as it falls
  float grow = smoothstep(0.0, 0.42, uDrip);
  float fall = max(uDrip - 0.42, 0.0) / 0.58;
  vec3 b = p - vec3(0.0, -1.03 - 0.08 * grow - 2.3 * fall * fall, 0.0);
  b.y /= 1.0 + 0.9 * fall;
  d = smin(d, length(b) - 0.088 * grow * (1.0 - 0.3 * fall), 0.03 + 0.15 * grow);

  return d * uScale;
}

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0016;
  return normalize(
    e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)
  );
}

// a rectangular studio light seen in direction d: 1 inside, soft edges
float softbox(vec3 d, vec3 dir, vec2 size, float soft) {
  float w = dot(d, dir);
  if (w <= 0.0) return 0.0;
  vec3 t = normalize(cross(vec3(0.0, 1.0, 0.0), dir));
  vec3 b = cross(dir, t);
  vec2 q = abs(vec2(dot(d, t), dot(d, b)) / w);
  vec2 e = smoothstep(size + soft, size - soft, q);
  return e.x * e.y;
}

// everything the oil can reflect
vec3 env(vec3 d) {
  // a dark studio: a faint sheen from above, a lime glow from the floor
  vec3 col = vec3(0.004, 0.011, 0.007);
  col += vec3(0.030, 0.060, 0.034) * smoothstep(0.0, 1.0, d.y);
  col += vec3(0.30, 0.46, 0.09) * smoothstep(-0.25, -1.0, d.y);

  // key light: a tall softbox, upper left
  col += vec3(1.0, 1.0, 0.95) * 16.0 * softbox(d, normalize(vec3(-0.6, 0.42, 0.68)), vec2(0.13, 0.8), 0.05);
  // a small window, upper right
  col += vec3(0.9, 1.0, 0.8) * 9.0 * softbox(d, normalize(vec3(0.62, 0.62, 0.48)), vec2(0.1, 0.2), 0.05);
  // a narrow lime strip low on the right
  col += vec3(0.78, 1.0, 0.45) * 5.0 * softbox(d, normalize(vec3(0.9, -0.1, 0.3)), vec2(0.05, 0.45), 0.04);
  // two strips behind the drop: they only show as thin bright rims on its outline
  col += vec3(0.85, 1.0, 0.7) * 4.0 * softbox(d, normalize(vec3(-0.8, 0.2, -0.56)), vec2(0.09, 0.9), 0.07);
  col += vec3(0.85, 1.0, 0.7) * 4.0 * softbox(d, normalize(vec3(0.8, 0.3, -0.52)), vec2(0.09, 0.9), 0.07);
  return col;
}

void main() {
  float shortSide = min(uRes.x, uRes.y);
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / shortSide * 2.0;

  // camera: circles the drop a little as the pointer moves
  const float focal = 2.85;
  vec3 ro = vec3(0.0, 0.0, 4.3);
  vec3 rd = normalize(vec3(uv, -focal));
  float yaw = uPointer.x * 0.3;
  float pitch = uPointer.y * 0.16;
  ro.yz *= rot(pitch);
  rd.yz *= rot(pitch);
  ro.xz *= rot(yaw);
  rd.xz *= rot(yaw);
  ro.y -= 0.15;

  float t = 0.0;
  float nearest = 1e5;  // closest the ray came to the oil, as an angle
  bool hit = false;
  vec3 p = ro;
  for (int i = 0; i < 80; i++) {
    p = ro + rd * t;
    float d = map(p);
    nearest = min(nearest, d / max(t, 0.001));
    if (d < 0.0012 * t) {
      hit = true;
      break;
    }
    t += d * 0.9;
    if (t > 9.0) break;
  }

  float pixel = 2.0 / (shortSide * focal);  // the angle one pixel covers
  vec3 col;
  float alpha;

  if (hit) {
    vec3 n = normalAt(p);
    vec3 r = reflect(rd, n);
    float fres = pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
    // hollows between the drop and a droplet reflect less
    float open = mix(0.3, 1.0, clamp(map(p + n * 0.16) / 0.16, 0.0, 1.0));

    // the lights drift slowly and lean with the pointer, so the reflections slide
    r.xz *= rot(-uPointer.x * 0.55 + 0.14 * sin(uTime * 0.23));
    r.yz *= rot(uPointer.y * 0.3 + 0.05 * sin(uTime * 0.31));

    // Black oil above, lime below, as in the logo. The line between them sloshes,
    // and tips towards the pointer.
    vec3 q = p / uScale;
    float level = -0.60 + 0.034 * sin(3.4 * q.x + 1.5 * uTime) + 0.022 * sin(5.3 * q.z - 1.1 * uTime) - 0.11 * uPointer.x * q.x;
    float lime = smoothstep(level + 0.012, level - 0.012, q.y) * smoothstep(0.68, 0.6, length(q.xz));
    // lit from the key light's side, deep green where the liquid is thickest
    float lit = 0.5 + 0.5 * dot(n, normalize(vec3(-0.6, 0.42, 0.68)));
    vec3 liquid = mix(vec3(0.60, 1.12, 0.06), vec3(0.035, 0.18, 0.02), smoothstep(level, -1.02, q.y));
    liquid *= 0.5 + 0.8 * lit * lit;
    liquid += vec3(0.5, 0.7, 0.16) * smoothstep(0.028, 0.0, level - q.y);  // bright meniscus
    liquid += vec3(0.3, 0.5, 0.05) * fres;

    col = mix(vec3(0.0012, 0.003, 0.002) + vec3(0.002, 0.006, 0.0035) * lit * lit, liquid * (0.7 + 0.3 * open), lime);
    col += env(r) * mix(0.085, 1.0, fres) * open;
    alpha = 1.0;
  } else {
    // soften the outline, and leave a faint lime halo around it
    float cover = 1.0 - smoothstep(0.0, 1.6 * pixel, nearest);
    float halo = 0.11 * exp(-nearest * 26.0) * uScale * smoothstep(0.35, -0.5, uv.y);
    col = env(rd) * cover + vec3(0.66, 0.82, 0.23) * halo;
    alpha = max(cover, halo);
    gl_FragColor = vec4(col, alpha);
    return;
  }

  col = 1.0 - exp(-col * 1.25);
  col = pow(col, vec3(0.4545));
  gl_FragColor = vec4(col * alpha, alpha);
}`;

const DRIP_PERIOD = 6.4; // seconds between drips
const DRIP_LANDS = 0.63; // point in the cycle where the drip reaches the pool drawn under the drop
const PIXEL_BUDGET = 1_000_000; // never shade more device pixels than this per frame
const QUALITY = [1, 0.8, 0.64, 0.5]; // resolution steps for devices that cannot keep up
const WINDOW = 60; // frames measured before each decision
const SLOW_FRAME = 24; // ms: a typical frame longer than this (under ~40 a second) is too slow
const HOPELESS_FRAME = 55; // ms: at the lowest quality and still this slow, give up

const backOut = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log || "shader failed to compile");
  }
  return shader;
}

/**
 * Starts the scene on `canvas`. Returns null if this browser cannot run it, so the
 * caller can show a plain image instead.
 *  - onDrip():    called each time a drip reaches the bottom of the view
 *  - onTooSlow(): called once if the device cannot keep up even at the lowest quality
 */
export function createOilScene(canvas, { onDrip, onTooSlow } = {}) {
  const options = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true };
  let gl = null;
  try {
    gl = canvas.getContext("webgl", options) || canvas.getContext("experimental-webgl", options);
  } catch {
    gl = null;
  }
  if (!gl) return null;

  let uniforms = null;
  let program = null;
  let buffer = null;
  function setup() {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "link failed");
    gl.useProgram(program);

    // one triangle that covers the whole canvas
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    uniforms = {};
    for (const name of ["uRes", "uTime", "uPointer", "uScale", "uAgit", "uDrip"]) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
  }
  try {
    setup();
  } catch {
    return null;
  }

  const state = {
    time: 0,
    drip: 0,
    intro: 0,
    introTarget: 0,
    pointer: [0, 0],
    pointerTarget: [0, 0],
    quality: 0,
    running: false,
    lost: false,
    frame: 0,
    last: 0,
    // frame-time watch (see watchSpeed)
    samples: new Float32Array(WINDOW),
    count: 0,
    settled: 0,
    strikes: 0,
    probing: false,
    before: 0,
    frozen: false,
  };

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(PIXEL_BUDGET / (width * height))) * QUALITY[state.quality];
    const w = Math.max(2, Math.round(width * scale));
    const h = Math.max(2, Math.round(height * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }

  function draw() {
    if (state.lost) return;
    const intro = state.intro;
    gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uTime, state.time);
    gl.uniform2f(uniforms.uPointer, state.pointer[0], state.pointer[1]);
    gl.uniform1f(uniforms.uScale, Math.max(0.0001, backOut(intro)));
    gl.uniform1f(uniforms.uAgit, (1 - intro) ** 2);
    gl.uniform1f(uniforms.uDrip, state.drip);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (intro > 0.002) gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Lowers the drawing resolution if this device cannot hold a smooth frame rate.
  // It judges by the typical (median) frame over a second or so, twice in a row, so
  // a few stalled frames change nothing. After each step down it checks that the
  // step actually helped: if not, the frame rate is being held back by something
  // else (a 30-frames-a-second power-saving mode, say) and the quality is restored.
  function watchSpeed(ms) {
    if (state.frozen) return;
    state.settled += ms;
    if (state.settled < 2600 || ms > 250) return; // skip the page-load rush and tab switches
    state.samples[state.count] = ms;
    state.count += 1;
    if (state.count < WINDOW) return;
    state.count = 0;
    const typical = Float32Array.from(state.samples).sort()[WINDOW >> 1];
    const lowest = state.quality === QUALITY.length - 1;
    const giveUp = () => {
      state.frozen = true;
      if (onTooSlow) {
        stop();
        onTooSlow();
      }
    };

    if (state.probing) {
      state.probing = false;
      if (typical > state.before * 0.87) {
        if (typical > HOPELESS_FRAME) return giveUp();
        state.quality -= 1;
        state.frozen = true;
        resize();
        return;
      }
    }
    if (typical <= SLOW_FRAME) {
      state.strikes = 0;
      return;
    }
    state.strikes += 1;
    if (state.strikes < 2) return;
    state.strikes = 0;
    if (!lowest) {
      state.before = typical;
      state.quality += 1;
      state.probing = true;
      resize();
    } else if (typical > HOPELESS_FRAME) {
      giveUp();
    } else {
      state.frozen = true; // as low as it goes, and still watchable
    }
  }

  function tick(now) {
    if (!state.running) return;
    state.frame = requestAnimationFrame(tick);
    const ms = state.last ? now - state.last : 16;
    state.last = now;
    const dt = Math.min(ms, 50) / 1000;

    state.time += dt;
    // the intro runs at its own pace so a slow first frame cannot skip it
    state.intro += (state.introTarget - state.intro) * Math.min(1, dt * 2.4);
    if (Math.abs(state.introTarget - state.intro) < 0.0005) state.intro = state.introTarget;
    for (let i = 0; i < 2; i += 1) {
      state.pointer[i] += (state.pointerTarget[i] - state.pointer[i]) * Math.min(1, dt * 3.2);
    }
    if (state.intro > 0.9) {
      const before = state.drip;
      state.drip = (state.drip + dt / DRIP_PERIOD) % 1;
      if (before < DRIP_LANDS && state.drip >= DRIP_LANDS && onDrip) onDrip();
    }

    draw();
    watchSpeed(ms);
  }

  function start() {
    if (state.running || state.lost) return;
    state.running = true;
    state.last = 0;
    state.frame = requestAnimationFrame(tick);
  }

  function stop() {
    state.running = false;
    cancelAnimationFrame(state.frame);
  }

  const onLost = (event) => {
    event.preventDefault();
    state.lost = true;
    cancelAnimationFrame(state.frame);
  };
  const onRestored = () => {
    try {
      setup();
    } catch {
      return;
    }
    state.lost = false;
    resize();
    if (state.running) {
      state.last = 0;
      state.frame = requestAnimationFrame(tick);
    } else {
      draw();
    }
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  resize();

  return {
    start,
    stop,
    resize() {
      resize();
      if (!state.running) draw();
    },
    /** Where the pointer is, -1..1 on each axis with 0,0 at the middle of the hero. */
    setPointer(x, y) {
      state.pointerTarget[0] = Math.max(-1, Math.min(1, x));
      state.pointerTarget[1] = Math.max(-1, Math.min(1, y));
    },
    /** 1 lets the drop form, 0 hides it. `instant` skips the animation. */
    setIntro(value, instant = false) {
      state.introTarget = value;
      if (instant) state.intro = value;
    },
    /** Draws one frozen frame (used when the visitor asked for reduced motion). */
    still({ time = 2.4, drip = 0.3 } = {}) {
      state.time = time;
      state.drip = drip;
      state.intro = state.introTarget;
      state.pointer[0] = state.pointerTarget[0];
      state.pointer[1] = state.pointerTarget[1];
      draw();
    },
    destroy() {
      stop();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (!state.lost) {
        gl.deleteProgram(program);
        gl.deleteBuffer(buffer);
      }
    },
  };
}
