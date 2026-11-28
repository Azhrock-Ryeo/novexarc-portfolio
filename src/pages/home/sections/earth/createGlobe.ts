import * as THREE from "three";
import { earthNetworkBase64 } from "./earthNetwork";
import { landMapSize } from "./landMap";

/**
 * The purple network Earth, drawn live instead of played back from a video.
 * Everything visual is tuned in the constants below; nothing here touches React.
 */

// ---- Tuning ---------------------------------------------------------------
const IDLE_SPIN = (Math.PI * 2) / 30; // One turn every 30s, the same pace as the original video.
const SPIN_RECOVERY = 0.9; // Seconds for a flick to settle back to the idle spin.
const MAX_SPIN = 9; // Radians per second cap after a hard flick.
const REST_PITCH = 0.2; // Slight tilt toward the viewer.
const MAX_PITCH = 0.62;
const AXIS_ROLL = -0.18;
const START_LONGITUDE = 128; // Asia-Pacific faces the visitor first.
const GLOBE_FILL = 0.8; // Globe radius as a fraction of the canvas half-size (the rest is glow).
const GLOW_REACH = 0.22; // How far the halo extends past the planet's edge, in planet radii.
const MAX_CANVAS_PIXELS = 1600; // Largest backing-store edge; keeps big retina screens fast.
const HOME = { lat: 14.6, lon: 121.0 }; // Manila beacon.

export type GlobeHandle = {
  setMotion: (enabled: boolean) => void;
  dispose: () => void;
};

type Options = {
  /** Folder that holds earth-land-2048.png and earth-land-4096.png. */
  imagesUrl: string;
  motionEnabled: boolean;
  onReady: () => void;
};

const LIGHT = "vec3(-0.52, 0.5, 0.69)";

const globeVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const globeFragment = /* glsl */ `
  uniform sampler2D uLand;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    float land = smoothstep(0.35, 0.65, texture2D(uLand, vUv).r);
    float lit = smoothstep(0.12, 0.96, dot(n, normalize(${LIGHT})));
    vec3 ocean = mix(vec3(0.012, 0.006, 0.03), vec3(0.11, 0.05, 0.26), pow(lit, 2.2));
    vec3 ground = mix(vec3(0.2, 0.12, 0.43), vec3(0.62, 0.45, 0.97), lit);
    vec3 color = mix(ocean, ground, land);
    float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.2);
    color += vec3(0.5, 0.27, 1.0) * rim * (0.18 + 0.82 * lit);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const networkVertex = /* glsl */ `
  varying vec3 vDir;
  varying vec3 vNormal;
  void main() {
    vDir = normalize(position);
    vNormal = normalize(normalMatrix * vDir);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uPointSize;
  }
`;

// Lines and nodes share one shader: brighter over land and on the lit side.
const networkFragment = /* glsl */ `
  uniform sampler2D uLand;
  uniform float uStrength;
  uniform float uRound;
  varying vec3 vDir;
  varying vec3 vNormal;
  void main() {
    if (uRound > 0.5 && length(gl_PointCoord - 0.5) > 0.5) discard;
    vec2 uv = vec2(atan(-vDir.z, vDir.x) / 6.2831853 + 0.5, asin(clamp(vDir.y, -1.0, 1.0)) / 3.14159265 + 0.5);
    float land = texture2D(uLand, uv).r;
    vec3 n = normalize(vNormal);
    float lit = smoothstep(0.12, 0.96, dot(n, normalize(${LIGHT})));
    float facing = smoothstep(0.0, 0.3, n.z);
    vec3 color = mix(vec3(0.5, 0.33, 0.95), vec3(0.9, 0.82, 1.0), land * lit);
    float alpha = (0.1 + 0.1 * land + 0.14 * lit) * facing * uStrength;
    gl_FragColor = vec4(color * alpha, 0.0);
  }
`;

// The halo is a flat disc that always faces the camera, so it is an exact
// circle sharing the planet's centre and outline at every size and tilt.
const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const glowFragment = /* glsl */ `
  uniform float uEdge;  // Planet outline radius, in the disc's own 0..1 radius.
  varying vec2 vUv;
  void main() {
    vec2 offset = (vUv - 0.5) * 2.0;
    float radius = length(offset);
    float outside = clamp((radius - uEdge) / (1.0 - uEdge), 0.0, 1.0);
    float falloff = pow(1.0 - outside, 2.6) * step(uEdge * 0.97, radius);
    // Brighter toward the light, like the lit limb of the planet itself.
    float lit = 0.4 + 0.6 * smoothstep(-0.8, 0.9, dot(offset / max(radius, 0.0001), normalize(${LIGHT}.xy)));
    gl_FragColor = vec4(vec3(0.5, 0.26, 1.0) * falloff * lit * 0.75, 0.0);
  }
`;

const beaconFragment = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float core = smoothstep(0.2, 0.0, d);
    float t = fract(uTime * 0.45);
    float ring = smoothstep(0.07, 0.0, abs(d - t)) * (1.0 - t);
    float alpha = clamp(core + ring * 0.9, 0.0, 1.0) * step(d, 1.0);
    gl_FragColor = vec4(vec3(0.55, 0.95, 1.0) * alpha, 0.0);
  }
`;

const beaconVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Latitude/longitude to a point on three.js' default sphere UV layout. */
function toVector(lat: number, lon: number, radius = 1) {
  const phi = THREE.MathUtils.degToRad(lat);
  const lambda = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(
    radius * Math.cos(phi) * Math.cos(lambda),
    radius * Math.sin(phi),
    -radius * Math.cos(phi) * Math.sin(lambda),
  );
}

/** Hand the main thread back to the browser for a moment (scrolling, animation), then carry on. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** The land outline is a pre-rendered map image, so nothing is computed at load time. */
async function loadLandTexture(url: string) {
  // Decoding off the main thread avoids a visible hitch while the page is scrolling.
  if ("createImageBitmap" in window) {
    try {
      const loader = new THREE.ImageBitmapLoader();
      loader.setOptions({ imageOrientation: "flipY" });
      const texture = new THREE.Texture(await loader.loadAsync(url));
      texture.flipY = false; // Already flipped while decoding.
      texture.wrapS = THREE.RepeatWrapping;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      return texture;
    } catch { /* Fall through to the ordinary image loader. */ }
  }
  const texture = await new THREE.TextureLoader().loadAsync(url);
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** The triangle network is pre-built by scripts/build-earth-network.mjs. */
function loadNetwork() {
  const text = atob(earthNetworkBase64);
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index += 1) bytes[index] = text.charCodeAt(index);
  const buffer = bytes.buffer;
  const header = new DataView(buffer);
  const pointCount = header.getUint32(0, true);
  const edgeCount = header.getUint32(4, true);
  const positions = new THREE.BufferAttribute(new Float32Array(buffer, 8, pointCount * 3), 3);
  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", positions);
  lines.setIndex(new THREE.BufferAttribute(new Uint16Array(buffer, 8 + pointCount * 12, edgeCount * 2), 1));
  const nodes = new THREE.BufferGeometry();
  nodes.setAttribute("position", positions);
  return { lines, nodes };
}

export async function createGlobe(canvas: HTMLCanvasElement, surface: HTMLElement, options: Options): Promise<GlobeHandle> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const landTexture = await loadLandTexture(`${options.imagesUrl}earth-land-${landMapSize(renderer.capabilities.maxTextureSize)}.png`);
  await breathe(); // Setting up 3D is split into short steps, so the page never freezes in one long one.
  const network = loadNetwork();
  await breathe();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  // Distance at which a unit sphere's silhouette fills GLOBE_FILL of the view.
  const half = THREE.MathUtils.degToRad(camera.fov / 2);
  camera.position.z = 1 / Math.sin(Math.atan(GLOBE_FILL * Math.tan(half)));

  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  tilt.rotation.z = AXIS_ROLL;
  tilt.add(spin);
  scene.add(tilt);

  const disposables: { dispose: () => void }[] = [landTexture];
  const track = <T extends { dispose: () => void }>(item: T) => { disposables.push(item); return item; };

  const planet = new THREE.Mesh(
    track(new THREE.SphereGeometry(1, 96, 64)),
    track(new THREE.ShaderMaterial({ vertexShader: globeVertex, fragmentShader: globeFragment, uniforms: { uLand: { value: landTexture } } })),
  );
  spin.add(planet);

  track(network.lines); track(network.nodes);
  const networkMaterial = (round: boolean, strength: number, pointSize: number) => track(new THREE.ShaderMaterial({
    vertexShader: `uniform float uPointSize;\n${networkVertex}`,
    fragmentShader: networkFragment,
    uniforms: { uLand: { value: landTexture }, uStrength: { value: strength }, uRound: { value: round ? 1 : 0 }, uPointSize: { value: pointSize } },
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, // Additive, with premultiplied colour.
  }));
  const pointMaterial = networkMaterial(true, 1.5, 3);
  spin.add(new THREE.LineSegments(network.lines, networkMaterial(false, 1, 1)));
  spin.add(new THREE.Points(network.nodes, pointMaterial));

  const beaconMaterial = track(new THREE.ShaderMaterial({
    vertexShader: beaconVertex, fragmentShader: beaconFragment, uniforms: { uTime: { value: 0 } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  }));
  const beacon = new THREE.Mesh(track(new THREE.PlaneGeometry(0.13, 0.13)), beaconMaterial);
  beacon.position.copy(toVector(HOME.lat, HOME.lon, 1.008));
  beacon.lookAt(toVector(HOME.lat, HOME.lon, 3));
  spin.add(beacon);

  // Seen in perspective, a unit sphere's outline is slightly wider than 1.
  const outline = camera.position.z / Math.sqrt(camera.position.z ** 2 - 1);
  const glowRadius = outline * (1 + GLOW_REACH);
  const glow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(glowRadius * 2, glowRadius * 2)),
    track(new THREE.ShaderMaterial({
      vertexShader: glowVertex, fragmentShader: glowFragment, uniforms: { uEdge: { value: outline / glowRadius } },
      transparent: true, depthWrite: false, blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    })),
  );
  scene.add(glow); // Fixed to the view, not to the planet's rotation.

  // ---- State ---------------------------------------------------------------
  let yaw = -Math.PI / 2 - THREE.MathUtils.degToRad(START_LONGITUDE);
  let pitch = REST_PITCH;
  let spinSpeed = 0;
  let motion = options.motionEnabled;
  let visible = false, disposed = false, dragging = false, started = false;
  let frame = 0, last = 0, clock = 0, intro = 0;
  let pointerId: number | null = null;
  let lastX = 0, lastY = 0, radiusPx = 1;
  let samples: { x: number; time: number }[] = [];

  const setState = (value: string) => { surface.dataset.rotationState = value; };

  const draw = () => {
    spin.rotation.y = yaw;
    tilt.rotation.x = pitch;
    const eased = 1 - Math.pow(1 - Math.min(intro, 1), 3);
    tilt.scale.setScalar(0.9 + 0.1 * eased);
    glow.scale.setScalar(0.9 + 0.1 * eased);
    beaconMaterial.uniforms.uTime.value = clock;
    renderer.render(scene, camera);
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(Math.round(rect.width), 1);
    const height = Math.max(Math.round(rect.height), 1);
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, MAX_CANVAS_PIXELS / width));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    pointMaterial.uniforms.uPointSize.value = Math.max(1.5, (width / 520) * 1.5) * ratio;
    radiusPx = Math.max((Math.min(width, height) / 2) * GLOBE_FILL, 1);
    draw();
  };

  const settled = () =>
    !dragging && intro >= 1 && !motion && Math.abs(spinSpeed) < 0.004 && Math.abs(pitch - REST_PITCH) < 0.004;

  const tick = (now: number) => {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    // While the slide holding the planet is faded out or hidden, keep the loop
    // ticking but skip all the 3D work.
    if ("checkVisibility" in canvas && !canvas.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
      last = 0;
      frame = requestAnimationFrame(tick);
      return;
    }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    if (started) intro = Math.min(intro + dt / 1.6, 1);
    if (!dragging) {
      const target = motion ? IDLE_SPIN : 0;
      spinSpeed = target + (spinSpeed - target) * Math.exp(-dt / SPIN_RECOVERY);
      yaw += spinSpeed * dt;
      pitch = REST_PITCH + (pitch - REST_PITCH) * Math.exp(-dt / 2.2);
    }
    draw();
    if (!settled()) frame = requestAnimationFrame(tick);
    else setState("paused");
  };

  const wake = () => {
    if (frame || disposed || !visible || document.hidden) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  };

  const release = () => {
    const old = pointerId;
    pointerId = null;
    dragging = false;
    delete surface.dataset.dragging;
    if (old !== null && surface.hasPointerCapture(old)) surface.releasePointerCapture(old);
  };

  const down = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary || pointerId !== null) return;
    pointerId = event.pointerId;
    dragging = true;
    spinSpeed = 0;
    lastX = event.clientX; lastY = event.clientY;
    samples = [{ x: lastX, time: performance.now() }];
    surface.setPointerCapture(pointerId);
    surface.dataset.dragging = "true";
    setState("dragging");
    wake();
  };

  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    const now = performance.now();
    yaw += (event.clientX - lastX) / radiusPx;
    // Vertical drags scroll the page on touch screens, so only a mouse tilts the planet.
    if (event.pointerType === "mouse") {
      pitch = THREE.MathUtils.clamp(pitch + (event.clientY - lastY) / radiusPx, -MAX_PITCH, MAX_PITCH);
    }
    lastX = event.clientX; lastY = event.clientY;
    samples.push({ x: lastX, time: now });
    samples = samples.filter((sample) => now - sample.time <= 140);
  };

  const up = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    const now = performance.now();
    const latest = samples.at(-1);
    const first = samples[0];
    release();
    // A pointer held still before release must not launch an old flick.
    if (event.type === "pointerup" && latest && first && now - latest.time < 110 && latest.time - first.time > 8) {
      const speed = (latest.x - first.x) / ((latest.time - first.time) / 1000) / radiusPx;
      spinSpeed = THREE.MathUtils.clamp(speed, -MAX_SPIN, MAX_SPIN);
    }
    setState(Math.abs(spinSpeed) > IDLE_SPIN * 1.5 ? "coasting" : "idle");
    wake();
  };

  const keyboard = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      spinSpeed = THREE.MathUtils.clamp(spinSpeed + (event.key === "ArrowRight" ? 2.4 : -2.4), -MAX_SPIN, MAX_SPIN);
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      pitch = THREE.MathUtils.clamp(pitch + (event.key === "ArrowDown" ? 0.22 : -0.22), -MAX_PITCH, MAX_PITCH);
    } else return;
    setState("coasting");
    wake();
  };

  const sync = () => {
    if (!visible || document.hidden) {
      cancelAnimationFrame(frame); frame = 0;
      release();
      return;
    }
    if (!started) {
      started = true;
      // A quick spin-up the first time the planet scrolls into view.
      if (motion) spinSpeed = 2.6; else intro = 1;
    }
    setState(motion ? "idle" : "paused");
    wake();
  };

  const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; };
  const restored = () => { landTexture.needsUpdate = true; wake(); };

  const visibility = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; sync(); }, { rootMargin: "120px" });
  const sizes = new ResizeObserver(resize);
  visibility.observe(canvas);
  sizes.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  surface.addEventListener("pointerdown", down);
  surface.addEventListener("pointermove", move);
  surface.addEventListener("pointerup", up);
  surface.addEventListener("pointercancel", up);
  surface.addEventListener("lostpointercapture", up);
  surface.addEventListener("keydown", keyboard);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  resize();
  // Prepare the shaders and send the map to the graphics card ahead of the
  // first frame, in the background where the browser supports it. Otherwise
  // the first frame would do all of it at once and the page would freeze.
  await breathe();
  try { await renderer.compileAsync(scene, camera); } catch { /* Older browsers compile on the first frame instead. */ }
  await breathe();
  renderer.initTexture(landTexture);
  await breathe();
  options.onReady();

  return {
    setMotion(enabled) {
      motion = enabled;
      if (!dragging) setState(enabled ? "idle" : "paused");
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", sync);
      surface.removeEventListener("pointerdown", down);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerup", up);
      surface.removeEventListener("pointercancel", up);
      surface.removeEventListener("lostpointercapture", up);
      surface.removeEventListener("keydown", keyboard);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      release();
      delete surface.dataset.rotationState;
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
