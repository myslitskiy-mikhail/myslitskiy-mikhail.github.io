import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { clients, contact, impact, projects, story, toolGroups } from "./data.js";

function Mark() {
  return <img src="/logos/M_mark.png" alt="" />;
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 L12 4 M6 4 H12 V10" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 7 L12 13 L20 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function IconIn() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 11 V17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="8" cy="8.1" r="0.9" fill="currentColor" />
      <path d="M12.2 17 v-3.3 a2 2 0 0 1 4 0 V17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const LOGO_MARK = [
  [0, 32],
  [60, 91],
  [151, 0],
  [211, 0],
  [211, 241],
  [152, 182],
  [151, 85],
  [102, 133],
  [60, 92],
  [59, 181],
  [0, 181],
];

function chromeEnvironment(width = 2048) {
  const canvas = document.createElement("canvas");
  const height = width / 2;
  const scale = width / 2048;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0e261c";
  ctx.fillRect(0, 0, width, height);

  const halo = ctx.createRadialGradient(1946 * scale, 400 * scale, 40 * scale, 1946 * scale, 400 * scale, 420 * scale);
  halo.addColorStop(0, "rgba(186, 224, 206, 0.7)");
  halo.addColorStop(0.35, "rgba(130, 186, 158, 0.32)");
  halo.addColorStop(1, "rgba(20, 50, 38, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(1680 * scale, 120 * scale, 368 * scale, 560 * scale);
  ctx.fillRect(0, 120 * scale, 120 * scale, 560 * scale);

  ctx.save();
  ctx.filter = `blur(${36 * scale}px)`;
  ctx.fillStyle = "#b7dcc8";
  ctx.beginPath();
  ctx.roundRect(1780 * scale, 250 * scale, 268 * scale, 300 * scale, 36 * scale);
  ctx.fill();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(512, 512, 0, 512, 512, 430);
  glow.addColorStop(0, "rgba(4, 16, 10, 0.28)");
  glow.addColorStop(0.35, "rgba(4, 16, 10, 0.12)");
  glow.addColorStop(0.7, "rgba(4, 16, 10, 0.035)");
  glow.addColorStop(1, "rgba(4, 16, 10, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 1024);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function logoShape(points) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], -points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    shape.lineTo(points[index][0], -points[index][1]);
  }
  shape.closePath();
  return shape;
}

function GlassMark() {
  const wrapRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phoneQuery = window.matchMedia("(max-width: 900px)");
    const phone = () => phoneQuery.matches;
    const compact = phone();
    const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 3);
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: phone() ? "default" : "high-performance",
    });
    renderer.setPixelRatio(pixelRatio());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setClearColor(0x000000, 0);
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 40);

    const equirect = chromeEnvironment(compact ? 512 : 2048);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromEquirectangular(equirect).texture;
    scene.environment = envMap;
    equirect.dispose();

    const extrude = {
      depth: 34,
      bevelEnabled: true,
      bevelThickness: 7,
      bevelSize: 4.4,
      bevelSegments: compact ? 5 : 18,
      curveSegments: 1,
    };
    const extruded = new THREE.ExtrudeGeometry(logoShape(LOGO_MARK), extrude);
    const smooth = mergeVertices(extruded, 1e-4);
    if (smooth !== extruded) extruded.dispose();
    smooth.computeVertexNormals();
    const geometries = [smooth];
    const material = compact
      ? new THREE.MeshStandardMaterial({
          color: "#c8edd8",
          metalness: 1,
          roughness: 0.18,
          envMapIntensity: 1.05,
        })
      : new THREE.MeshPhysicalMaterial({
          color: "#c8edd8",
          metalness: 1,
          roughness: 0.1,
          envMapIntensity: 1.15,
          clearcoat: 0.28,
          clearcoatRoughness: 0.2,
        });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("void main() {", "varying vec3 vGrainPos;\nvoid main() {")
        .replace("#include <project_vertex>", "#include <project_vertex>\n\tvGrainPos = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "void main() {",
          `varying vec3 vGrainPos;
           float grainHash(vec3 p) {
             return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
           }
           float grainNoise(vec3 p) {
             vec3 i = floor(p);
             vec3 f = fract(p);
             f = f * f * (3.0 - 2.0 * f);
             float n000 = grainHash(i);
             float n100 = grainHash(i + vec3(1.0, 0.0, 0.0));
             float n010 = grainHash(i + vec3(0.0, 1.0, 0.0));
             float n110 = grainHash(i + vec3(1.0, 1.0, 0.0));
             float n001 = grainHash(i + vec3(0.0, 0.0, 1.0));
             float n101 = grainHash(i + vec3(1.0, 0.0, 1.0));
             float n011 = grainHash(i + vec3(0.0, 1.0, 1.0));
             float n111 = grainHash(i + vec3(1.0, 1.0, 1.0));
             return mix(
               mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
               mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
               f.z
             );
           }
           void main() {`,
        )
        .replace(
          "#include <opaque_fragment>",
          `float facing = saturate(dot(normalize(normal), normalize(vViewPosition)));
           float edge = pow(1.0 - facing, 5.0);
           gl_FragColor = vec4(outgoingLight + vec3(0.26, 0.86, 0.48) * edge * 0.4, 1.0);`,
        );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
         float grain = ${compact ? "grainNoise(vGrainPos * 3.2)" : "grainNoise(vGrainPos * 2.4) * 0.55 + grainNoise(vGrainPos * 5.2) * 0.45"};
         vec3 body = max(gl_FragColor.rgb, vec3(12.0, 42.0, 26.0) / 255.0);
         gl_FragColor.rgb = mix(gl_FragColor.rgb, body, 0.5);
         float luma = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
         gl_FragColor.rgb = mix(vec3(luma), gl_FragColor.rgb, 1.4);
         gl_FragColor.rgb *= vec3(0.95, 1.06, 0.95);
         float shade = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
         gl_FragColor.rgb *= mix(0.93, 0.98, smoothstep(0.18, 0.72, shade));
         gl_FragColor.rgb *= 0.94 + grain * 0.1;`,
      );
    };
    const group = new THREE.Group();
    geometries.forEach((geometry) => group.add(new THREE.Mesh(geometry, material)));
    const bounds = new THREE.Box3().setFromObject(group);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    geometries.forEach((geometry) => geometry.translate(-center.x, -center.y, -center.z));
    const fitted = 2.3 / size.x;
    group.scale.setScalar(fitted);
    group.rotation.x = 0;
    group.rotation.z = 0;
    scene.add(group);

    const shadowMap = shadowTexture();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, size.y * fitted * 0.36),
      new THREE.MeshBasicMaterial({
        map: shadowMap,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    shadow.position.set(0, -size.y * fitted * 0.42, -0.42);
    scene.add(shadow);

    if (compact) {
      const key = new THREE.DirectionalLight("#e7f8ef", 2.4);
      key.position.set(-1.7, 1.45, 2.4);
      scene.add(key);
    } else {
      RectAreaLightUniformsLib.init();
      const key = new THREE.RectAreaLight("#e7f8ef", 3.2, 4.4, 3.2);
      key.position.set(-1.7, 1.45, 2.4);
      key.lookAt(0.12, -0.18, 0);
      scene.add(key);
    }

    const modelWidth = 2.3;
    const modelHeight = size.y * fitted;
    let lastW = 0;
    let lastH = 0;
    let lastRatio = 0;
    const fit = () => {
      const width = Math.round(wrap.clientWidth);
      const height = Math.round(wrap.clientHeight);
      const ratio = pixelRatio();
      if (width < 1 || height < 1) return;
      if (compact && lastW > 0 && width === lastW) return;
      if (width === lastW && height === lastH && ratio === lastRatio) return;
      lastW = width;
      lastH = height;
      lastRatio = ratio;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const span = 2 * Math.tan(fov / 2);
      const distanceForWidth = modelWidth / 0.96 / (span * camera.aspect);
      const distanceForHeight = modelHeight / 0.74 / span;
      camera.position.set(0, 0, Math.max(distanceForWidth, distanceForHeight));
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(wrap);

    let frame = 0;
    let turn = 0;
    let last = performance.now();
    let alive = true;
    let phoneSeen = false;
    let spinFrame = 0;
    const shouldSpin = () => alive && phone() && phoneSeen && window.scrollY > 8 && !document.hidden && !reduce;
    const spin = (now) => {
      if (!shouldSpin()) {
        spinFrame = 0;
        return;
      }
      spinFrame = requestAnimationFrame(spin);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      group.rotation.x = 0;
      group.rotation.z = 0;
      turn += dt * 0.26;
      group.rotation.y = turn;
      renderer.render(scene, camera);
    };
    const wakeSpin = () => {
      if (shouldSpin() && !spinFrame) spinFrame = requestAnimationFrame(spin);
    };
    const onMode = () => {
      if (phone()) {
        wakeSpin();
        return;
      }
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      phoneSeen = entry.isIntersecting;
      wakeSpin();
    });
    visibility.observe(wrap);
    window.addEventListener("scroll", wakeSpin, { passive: true });
    window.addEventListener("resize", onMode);
    renderer.compileAsync(scene, camera).then(() => {
      if (!alive) return;
      renderer.render(scene, camera);
    });
    const loop = (now) => {
      if (!alive) return;
      if (phone()) {
        frame = 0;
        wakeSpin();
        return;
      }
      frame = requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      group.rotation.x = 0;
      group.rotation.z = 0;
      if (!reduce) {
        turn += dt * 0.26;
        group.rotation.y = turn;
      }
      renderer.render(scene, camera);
    };
    if (!phone()) frame = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      if (spinFrame) cancelAnimationFrame(spinFrame);
      window.removeEventListener("scroll", wakeSpin);
      window.removeEventListener("resize", onMode);
      visibility.disconnect();
      observer.disconnect();
      geometries.forEach((geometry) => geometry.dispose());
      material.dispose();
      shadow.geometry.dispose();
      shadow.material.map.dispose();
      shadow.material.dispose();
      envMap.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="mark-scene" ref={wrapRef} aria-hidden="true" />;
}

function Cover({ project, open = false }) {
  const choices = project.links.length > 1 ? project.links : [];
  return (
    <div className={`cover tone-${project.tone}${open ? " is-open" : ""}`}>
      <img src={project.cover} alt="" />
      <ul className="tags">
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      {choices.length > 0 && (
        <div className="cover-actions">
          {choices.map((link) => (
            <a
              className="cover-btn"
              href={link.href}
              target="_blank"
              rel="noreferrer"
              key={link.href}
              aria-label={`${project.name}, ${link.label}`}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function WorkCard({ project }) {
  const [open, setOpen] = useState(false);
  const multiple = project.links.length > 1;
  const toggleChoices = (event) => {
    if (!multiple || event.target.closest("a")) return;
    if (window.matchMedia("(min-width: 901px)").matches) return;
    setOpen((value) => !value);
  };
  return (
    <article className={`card reveal layout-${project.layout}`} onClick={toggleChoices}>
      {multiple ? (
        <>
          <Cover project={project} open={open} />
          <div className="card-meta">
            <h3>{project.name}</h3>
            <span>{project.year}</span>
          </div>
          <p>{project.summary}</p>
        </>
      ) : (
        <a className="card-link" href={project.links[0].href} target="_blank" rel="noreferrer" aria-label={project.name}>
          <Cover project={project} />
          <div className="card-meta">
            <h3>
              {project.name} <Arrow />
            </h3>
            <span>{project.year}</span>
          </div>
          <p>{project.summary}</p>
        </a>
      )}
    </article>
  );
}

let scrollToken = 0;
let scrollFrame = 0;
let stopScroll = null;
let wheelTarget = 0;
let wheelExpect = 0;
let wheelFrame = 0;
let wheelDriving = false;

function stopWheelGlide() {
  if (wheelFrame) cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
  wheelTarget = window.scrollY;
  wheelExpect = window.scrollY;
}

function maxPageScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function glideWheel() {
  const max = maxPageScroll();
  wheelTarget = Math.max(0, Math.min(wheelTarget, max));
  const current = window.scrollY;
  const delta = wheelTarget - current;
  if (Math.abs(delta) < 0.5) {
    wheelDriving = true;
    wheelExpect = wheelTarget;
    window.scrollTo(0, wheelTarget);
    wheelDriving = false;
    wheelFrame = 0;
    return;
  }
  const next = current + delta * 0.04;
  wheelExpect = next;
  wheelDriving = true;
  window.scrollTo(0, next);
  wheelDriving = false;
  wheelFrame = requestAnimationFrame(glideWheel);
}

let lastWheelAt = 0;

function wheelPixels(event) {
  if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return 0;
  if (event.webkitDirectionInvertedFromDevice) return 0;
  const now = performance.now();
  const gap = now - lastWheelAt;
  lastWheelAt = now;
  const fractional = Math.abs(event.deltaY % 1) > 0.01;
  if (event.deltaMode === 0 && fractional && Math.abs(event.deltaY) < 30) return 0;
  if (!event.deltaY) return 0;
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * window.innerHeight * 0.9;
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * 40;
  if (gap > 45 && Math.abs(event.deltaY) < 40) return Math.sign(event.deltaY) * 110;
  return event.deltaY;
}

function onNotchWheel(event) {
  const delta = wheelPixels(event);
  if (!delta) return;
  event.preventDefault();
  stopScroll?.();
  if (!wheelFrame) wheelTarget = window.scrollY;
  wheelTarget = Math.max(0, Math.min(maxPageScroll(), wheelTarget + delta));
  if (!wheelFrame) wheelFrame = requestAnimationFrame(glideWheel);
}

function smoothScrollTo(top, glide = false) {
  stopWheelGlide();
  stopScroll?.();
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const target = Math.max(0, Math.min(top, max));
  const start = window.scrollY;
  const distance = target - start;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || Math.abs(distance) < 1) {
    window.scrollTo({ top: target, behavior: "auto" });
    return;
  }
  const root = document.documentElement;
  root.style.scrollBehavior = "auto";
  const token = ++scrollToken;
  const span = Math.abs(distance);
  const duration = glide
    ? Math.min(3600, Math.max(900, span * 0.48))
    : Math.min(1800, Math.max(720, span * 0.22));
  const started = performance.now();
  const detach = () => {
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchmove", cancel);
    window.removeEventListener("keydown", cancel);
    if (stopScroll === cancel) stopScroll = null;
    document.documentElement.style.scrollBehavior = "";
  };
  const cancel = () => {
    if (scrollToken !== token) return;
    scrollToken += 1;
    cancelAnimationFrame(scrollFrame);
    detach();
  };
  stopScroll = cancel;
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchmove", cancel, { passive: true });
  window.addEventListener("keydown", cancel);
  const tick = (now) => {
    if (token !== scrollToken) return;
    const t = Math.min(1, (now - started) / duration);
    const eased = glide
      ? t * t * t * (t * (t * 6 - 15) + 10)
      : (1 - Math.cos(Math.PI * t)) / 2;
    window.scrollTo({ top: start + distance * eased, behavior: "auto" });
    if (t < 1) scrollFrame = requestAnimationFrame(tick);
    else detach();
  };
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(tick);
}

export default function App() {

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stage = document.getElementById("story");
    const heroCopy = document.querySelector(".hero-copy");
    const marquee = document.querySelector(".marquee");
    const glow = document.querySelector(".home-glow");
    const light = document.querySelector(".story-light");
    const mark = document.querySelector(".mark-scene");
    const chapters = [...document.querySelectorAll(".story-copy")];
    const sticky = stage?.querySelector(".stage-sticky");
    const topbar = document.querySelector(".topbar");
    const work = document.querySelector(".work");
    const workGrid = work?.querySelector(".work-grid");
    if (stage) stage.style.height = "";
    if (work) {
      work.style.marginTop = "";
      work.style.opacity = "";
      work.style.filter = "";
      work.style.transform = "";
      work.style.pointerEvents = "";
    }
    if (workGrid) {
      workGrid.style.opacity = "";
      workGrid.style.filter = "";
    }
    if (mark) mark.style.filter = "";
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const phase = (value, start, end) => {
      const t = clamp((value - start) / (end - start), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const ranges = [
      [0.08, 0.2, 0.32, 0.42],
      [0.36, 0.46, 0.56, 0.66],
      [0.6, 0.7, 0.78, 0.88],
      [0.82, 0.92, 1.05, 1.2],
    ];
    const phoneRanges = [
      [0.14, 0.23, 0.32, 0.4],
      [0.38, 0.46, 0.56, 0.64],
      [0.62, 0.7, 0.79, 0.86],
      [0.84, 0.91, 0.97, 1],
    ];
    const markKeys = [
      { at: 0, x: 0.5, y: 0.72 },
      { at: 0.2, x: 0.5, y: 0.55 },
      { at: 0.34, x: 0.5, y: 0.55 },
      { at: 0.46, x: 0.38, y: 0.5 },
      { at: 0.58, x: 0.38, y: 0.5 },
      { at: 0.7, x: 0.62, y: 0.5 },
      { at: 0.82, x: 0.62, y: 0.5 },
      { at: 0.93, x: 0.5, y: 0.44 },
      { at: 1, x: 0.5, y: 0.44 },
    ];
    const slots = [
      { left: "50%", right: "auto", tx: "-50%", top: "27%", width: "min(620px, 58vw)", align: "center" },
      { left: "auto", right: "14vw", tx: "0", top: "48%", width: "min(420px, 30vw)", align: "left" },
      { left: "14vw", right: "auto", tx: "0", top: "48%", width: "min(420px, 30vw)", align: "left" },
      { left: "50%", right: "auto", tx: "-50%", top: "71%", width: "min(620px, 56vw)", align: "center" },
    ];
    const along = (keys, key, value) => {
      let index = 1;
      while (index < keys.length && keys[index].at < value) index += 1;
      const from = keys[index - 1];
      const to = keys[Math.min(index, keys.length - 1)];
      const t = from.at === to.at ? 1 : phase(value, from.at, to.at);
      return from[key] + (to[key] - from[key]) * t;
    };
    let frame = 0;
    let marqueeDistance = 0;
    let stageTop = 0;
    let stageHeight = 0;
    let heroHeight = 0;
    let heroScreenH = 0;
    const chapterHeights = [];
    const mobileLayout = { modelH: 160, textH: 160, marqueeH: 0, stickyH: 0, stickyW: 0, viewH: 0 };
    const measureMobile = () => {
      stageTop = stage?.offsetTop || 0;
      stageHeight = stage?.offsetHeight || 0;
      heroHeight = heroCopy?.offsetHeight || 0;
      chapters.forEach((chapter, index) => {
        chapterHeights[index] = chapter.offsetHeight || 0;
      });
      mobileLayout.modelH = mark?.offsetHeight || 160;
      mobileLayout.textH = Math.max(160, ...chapters.map((chapter) => chapter.offsetHeight || 0));
      mobileLayout.marqueeH = marquee?.offsetHeight || 0;
      mobileLayout.stickyH = sticky?.clientHeight || 0;
      mobileLayout.stickyW = sticky?.clientWidth || 0;
      heroScreenH = stage?.querySelector(".stage-hero")?.offsetHeight || 0;
      marqueeDistance = document.querySelector(".marquee-set")?.offsetWidth || 0;
    };
    const heroScreen = stage?.querySelector(".stage-hero");
    let lockedWidth = -1;
    const lockPhoneScreen = () => {
      if (!stage || !heroScreen || !sticky) return;
      if (reduce.matches || window.innerWidth > 900) {
        stage.style.height = "";
        heroScreen.style.height = "";
        heroScreen.style.marginBottom = "";
        sticky.style.height = "";
        lockedWidth = -1;
        return;
      }
      if (lockedWidth === window.innerWidth) return;
      lockedWidth = window.innerWidth;
      const screen = Math.round(window.visualViewport?.height || window.innerHeight);
      const lift = 16;
      mobileLayout.viewH = screen;
      stage.style.height = `${Math.round(screen * 7.6)}px`;
      heroScreen.style.height = `${screen - lift}px`;
      heroScreen.style.marginBottom = `-${screen - lift}px`;
      sticky.style.height = `${screen - lift}px`;
    };
    lockPhoneScreen();
    measureMobile();

    const scrollTop = () => window.visualViewport?.pageTop ?? window.scrollY;
    let viewportWidth = window.innerWidth;

    const apply = () => {
      frame = 0;
      const top = scrollTop();
      const away = top > 32;
      if (topbar && topbar.classList.contains("is-away") !== away) topbar.classList.toggle("is-away", away);
      if (reduce.matches || !stage) return;
      const total = stageHeight - (mobileLayout.stickyH || window.innerHeight);
      const passed = clamp(top - stageTop, 0, Math.max(total, 1));
      const next = total > 0 ? passed / total : 0;
      const setStyle = (element, property, value) => {
        if (element.style[property] !== value) element.style[property] = value;
      };

      const wide = window.innerWidth > 900;
      const progress = wide ? next : mobileShown;
      if (!wide) {
        const heroFade = phase(progress, 0.025, 0.14);
        setStyle(heroCopy, "opacity", String(1 - heroFade));
        setStyle(heroCopy, "filter", heroFade < 0.02 ? "none" : `blur(${(6 * heroFade).toFixed(2)}px)`);
        const heroY = -heroHeight * 0.5 - 100 * heroFade;
        setStyle(heroCopy, "transform", `translate3d(-50%, ${heroY.toFixed(2)}px, 0px) scale(${(1 - 0.1 * heroFade).toFixed(3)})`);
        setStyle(heroCopy, "pointerEvents", heroFade > 0.92 ? "none" : "auto");
        setStyle(marquee, "opacity", String(1 - heroFade));
        setStyle(marquee, "transform", `translate3d(0, ${(16 * heroFade).toFixed(2)}px, 0)`);
        setStyle(glow, "opacity", String(1 - phase(progress, 0.08, 0.28)));
        const modelIn = phase(progress, 0, 0.22);
        const lightIn = phase(progress, 0.06, 0.24) * (1 - phase(progress, 0.91, 1));
        setStyle(light, "opacity", String(0.72 * lightIn));
        setStyle(mark, "opacity", String(modelIn));
      } else {
        const heroFade = phase(next, 0.04, 0.2);
        setStyle(heroCopy, "opacity", String(1 - heroFade));
        setStyle(heroCopy, "filter", heroFade < 0.02 ? "none" : `blur(${6 * heroFade}px)`);
        const heroY = -heroHeight * 0.54 - 72 * heroFade;
        setStyle(heroCopy, "transform", `translate3d(-50%, ${heroY.toFixed(2)}px, 0px) scale(${Number((1 - 0.08 * heroFade).toFixed(3))})`);
        setStyle(heroCopy, "pointerEvents", heroFade > 0.92 ? "none" : "auto");
        setStyle(marquee, "opacity", String(1 - heroFade));
        setStyle(marquee, "transform", `translate3d(0, ${18 * heroFade}px, 0)`);
        setStyle(glow, "opacity", String(1 - phase(next, 0.12, 0.34)));
        const presence = phase(next, 0.1, 0.28);
        const leave = 1 - phase(next, 0.9, 1);
        setStyle(light, "opacity", String(0.78 * presence * leave));
        setStyle(mark, "opacity", String(phase(next, 0.12, 0.26)));
      }

      if (wide) {
        const stageW = mobileLayout.stickyW || window.innerWidth;
        const modelW = Math.min(280, stageW * 0.26);
        const textW = Math.min(420, stageW * 0.3);
        const gap = 112;
        const side = Math.max(88, (stageW - textW - gap - modelW) / 2);
        const modelLeftX = (side + modelW / 2) / stageW;
        markKeys[3].x = modelLeftX;
        markKeys[4].x = modelLeftX;
        markKeys[5].x = 1 - modelLeftX;
        markKeys[6].x = 1 - modelLeftX;
        slots[1] = { left: "auto", right: `${side}px`, tx: "0", top: "50%", width: `${textW}px`, align: "left" };
        slots[2] = { left: `${side}px`, right: "auto", tx: "0", top: "50%", width: `${textW}px`, align: "left" };
      }
      const markX = wide ? along(markKeys, "x", progress) : 0.5;
      const markY = wide ? along(markKeys, "y", progress) : 0.68;
      const basis = wide ? 0 : mobileLayout.viewH || mobileLayout.stickyH;
      const modelIn = wide ? 1 : phase(progress, 0, 0.22);
      setStyle(mark, "top", wide ? `${markY * 100}%` : `${(markY * basis).toFixed(2)}px`);
      setStyle(mark, "left", `${markX * 100}%`);
      setStyle(mark, "transform", wide ? "translate(-50%, -50%)" : `translate(-50%, -50%) scale(${(0.04 + 0.96 * modelIn).toFixed(3)})`);
      setStyle(mark, "filter", "none");
      if (sticky) {
        const translateX = (markX - 0.5) * mobileLayout.stickyW;
        const translateY = (markY - (wide ? 0.5 : 0.458)) * (wide ? mobileLayout.stickyH : basis);
        setStyle(light, "transform", `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0)`);
      }

      chapters.forEach((chapter, index) => {
        const [startIn, endIn, startOut, endOut] = (wide ? ranges : phoneRanges)[index];
        const shown = phase(progress, startIn, endIn);
        const hidden = index === chapters.length - 1 ? 0 : phase(progress, startOut, endOut);
        const opacity = shown * (1 - hidden);
        const shift = wide ? (1 - shown) * 48 - 64 * hidden : (1 - shown) * 64 - 80 * hidden;
        const scale = wide ? 0.96 + 0.04 * shown - 0.03 * hidden : 0.94 + 0.06 * shown - 0.04 * hidden;
        const blur = (1 - shown + hidden) * 6;
        const slot = wide
          ? slots[index]
          : { left: "50%", right: "auto", tx: "-50%", top: basis ? `${(0.27 * basis).toFixed(2)}px` : "27%", width: "calc(100% - 48px)", align: "center" };
        setStyle(chapter, "opacity", opacity.toFixed(3));
        setStyle(chapter, "filter", blur < 0.3 ? "none" : `blur(${blur.toFixed(2)}px)`);
        setStyle(chapter, "left", slot.left);
        setStyle(chapter, "right", slot.right);
        setStyle(chapter, "top", slot.top);
        setStyle(chapter, "width", slot.width);
        setStyle(chapter, "textAlign", slot.align);
        const chapterY = shift - (chapterHeights[index] || 0) / 2;
        const tx = slot.tx === "-50%" ? "-50%" : "0px";
        setStyle(chapter, "transform", `translate3d(${tx}, ${chapterY.toFixed(2)}px, 0px) scale(${Number(scale.toFixed(3))})`);
      });
    };

    const onScroll = () => {
      if (window.innerWidth <= 900) {
        const stickyH = mobileLayout.stickyH || window.innerHeight;
        const total = Math.max(stageHeight - stickyH, 1);
        mobileTarget = clamp(scrollTop() - stageTop, 0, total) / total;
        if (!dampFrame) dampFrame = requestAnimationFrame(dampMobile);
        return;
      }
      if (!frame) frame = requestAnimationFrame(apply);
    };
    let alive = true;
    let mobileTarget = 0;
    let mobileShown = 0;
    let dampFrame = 0;
    const dampMobile = () => {
      dampFrame = 0;
      if (!alive || window.innerWidth > 900) return;
      mobileShown += (mobileTarget - mobileShown) * (1 - Math.exp(-8 / 60));
      if (Math.abs(mobileShown - mobileTarget) < 0.0004) mobileShown = mobileTarget;
      apply();
      if (mobileShown !== mobileTarget) dampFrame = requestAnimationFrame(dampMobile);
    };
    const onResize = () => {
      const width = window.innerWidth;
      if (width <= 900 && width === viewportWidth) return;
      viewportWidth = width;
      lockPhoneScreen();
      measureMobile();
      onScroll();
    };
    if (document.activeElement?.closest?.(".topbar")) document.activeElement.blur();
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    reduce.addEventListener("change", onScroll);
    document.fonts?.ready.then(() => {
      if (!alive) return;
      lockPhoneScreen();
      measureMobile();
      onScroll();
    });

    const track = document.querySelector(".marquee-track");
    const loopSet = track?.querySelector(".marquee-set");
    let offset = 0;
    let lastTick = performance.now();
    let ticker = 0;
    const speed = 39;
    const tick = (now) => {
      const dt = Math.min(64, now - lastTick);
      lastTick = now;
      if (!reduce.matches && loopSet && track && marqueeDistance > 0) {
        offset = (offset + (speed * dt) / 1000) % marqueeDistance;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      ticker = requestAnimationFrame(tick);
    };
    ticker = requestAnimationFrame(tick);

    const syncWheel = () => {
      if (wheelDriving) return;
      if (wheelFrame && Math.abs(window.scrollY - wheelExpect) > 1) {
        stopWheelGlide();
        return;
      }
      if (!wheelFrame) wheelTarget = window.scrollY;
    };
    const trackWheel = () => {
      if (reduce.matches) {
        window.removeEventListener("wheel", onNotchWheel, { capture: true });
        stopWheelGlide();
        return;
      }
      window.addEventListener("wheel", onNotchWheel, { passive: false, capture: true });
    };
    trackWheel();
    reduce.addEventListener("change", trackWheel);
    window.addEventListener("scroll", syncWheel, { passive: true });
    window.addEventListener("touchstart", stopWheelGlide, { passive: true });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(ticker);
      if (dampFrame) cancelAnimationFrame(dampFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", syncWheel);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onNotchWheel, { capture: true });
      window.removeEventListener("touchstart", stopWheelGlide);
      reduce.removeEventListener("change", onScroll);
      reduce.removeEventListener("change", trackWheel);
      stopWheelGlide();
    };
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll(".reveal, .line-reveal, .fade-in, .chip-reveal");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return undefined;
    const reveal = (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        obs.unobserve(entry.target);
      });
    };
    const observer = new IntersectionObserver(reveal, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    const early = new IntersectionObserver(reveal, { threshold: 0, rootMargin: "0px 0px 18% 0px" });
    nodes.forEach((node) => {
      (node.matches(".layout-offset, .layout-wide, .impact-list .reveal:nth-child(n + 3)") ? early : observer).observe(node);
    });
    return () => {
      observer.disconnect();
      early.disconnect();
    };
  }, []);

  const go = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    smoothScrollTo(target.getBoundingClientRect().top + window.scrollY);
  };
  const goReach = () => {
    const target = document.getElementById("reach");
    if (!target) return;
    smoothScrollTo(target.getBoundingClientRect().top + window.scrollY - 96, true);
  };
  const retainKeyboardFocus = (event) => {
    if (event.button === 0) event.preventDefault();
  };
  const goAbout = () => {
    const stage = document.getElementById("story");
    if (!stage) return;
    const compact = window.matchMedia("(max-width: 900px), (prefers-reduced-motion: reduce)").matches;
    if (compact) {
      smoothScrollTo(stage.getBoundingClientRect().top + window.scrollY);
      return;
    }
    const total = stage.offsetHeight - window.innerHeight;
    const top = stage.getBoundingClientRect().top + window.scrollY;
    smoothScrollTo(top + total * 0.26);
  };

  return (
    <>
      <div className="grid" />
      <header className="topbar">
        <div className="logo-slot">
          <a
            className="logo"
            href="#top"
            aria-label="Mikhail Myslitskiy, home"
            onClick={(event) => {
              event.preventDefault();
              smoothScrollTo(0);
            }}
          >
            <Mark />
          </a>
          <span className="logo-slot-size" aria-hidden="true">
            Get in touch
            <Arrow />
          </span>
        </div>
        <nav className="nav-pill" aria-label="Main navigation">
          <button type="button" onMouseDown={retainKeyboardFocus} onClick={goAbout}>About</button>
          <button type="button" onMouseDown={retainKeyboardFocus} onClick={() => go("work")}>Work</button>
          <button type="button" onMouseDown={retainKeyboardFocus} onClick={goReach}>Contact</button>
        </nav>
        <button className="topbar-cta" type="button" onMouseDown={retainKeyboardFocus} onClick={goReach}>
          Get in touch
          <Arrow />
        </button>
      </header>
      <div className="topbar-blur" aria-hidden="true" />

      <aside className="rail" aria-label="Contact links">
        <ContactIcon label="Email" href={contact.email ? `mailto:${contact.email}` : ""}>
          <IconMail />
        </ContactIcon>
        <ContactIcon label="LinkedIn" href={contact.linkedin}>
          <IconIn />
        </ContactIcon>
      </aside>

      <main id="top">
        <section className="stage" id="story">
          <div className="stage-hero">
            <div className="home-glow" aria-hidden="true" />
            <div className="hero-copy">
              <h1 aria-label="I’m Mikhail, a designer.">
                <span className="hero-line">
                  <span>I’m Mikhail,</span>
                </span>
                <span className="hero-line">
                  <span>
                    <em>a designer.</em>
                  </span>
                </span>
              </h1>
              <p>
                Senior Product Designer. Six years across products, design systems, and interfaces — B2B and B2C.
                Currently at LUKOIL.
              </p>
              <button className="btn" type="button" onClick={goReach}>
                Get in touch
              </button>
            </div>
            <div className="marquee" aria-hidden="true">
              <div className="marquee-track">
                {[0, 1].map((copy) => (
                  <div className="marquee-set" key={copy}>
                    {[0, 1, 2].map((repeat) =>
                      clients.map((logo) => (
                        <span className="marquee-logo" key={`${copy}-${repeat}-${logo.name}`}>
                          <img src={logo.src} alt={logo.name} />
                        </span>
                      )),
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="stage-sticky">
            <div className="story-light" aria-hidden="true" />
            <GlassMark />
            {story.map((item) => (
              <div className="story-copy" key={item.accent}>
                <h2>
                  {item.lead}
                  <br />
                  <em>{item.accent}</em>
                </h2>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="work" id="work">
          <div className="work-head">
            <h2>
              Selected <em>work</em>
            </h2>
            <p>Selected projects / 01 to 04</p>
          </div>
          <div className="work-grid">
            {projects.map((project) => (
              <WorkCard project={project} key={project.id} />
            ))}
          </div>
        </section>

        <section className="impact" id="impact" aria-label="Impact">
          <div className="impact-head">
            <h2>
              In the <em>work.</em>
            </h2>
          </div>
          <ul className="impact-list">
            {impact.map((item) => (
              <li className="reveal" key={item.label}>
                <p className="impact-value">{item.value}</p>
                <div>
                  <p className="impact-label">{item.label}</p>
                  <p className="impact-detail">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="tools" aria-label="Tools">
          <div className="tools-head">
            <h2>
              The <em>craft.</em>
            </h2>
          </div>
          <div className="tools-groups">
            {toolGroups.map((group) => (
              <article key={group.title}>
                <h3>{group.title}</h3>
                <ul className="chip-reveal">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="contact" id="contact">
          <h2 className="line-reveal" aria-label="Looking for your next designer?">
            <span className="mask-line">
              <span>Looking for your</span>
            </span>
            <span className="mask-line">
              <span>
                <em>next designer?</em>
              </span>
            </span>
          </h2>
          <p className="fade-in">
            I’m open to new opportunities in product design, UX, and design systems — with a team building meaningful products. If you want a designer who thinks in systems and cares about the details, let’s connect.
          </p>
          <div className="contact-links fade-in" id="reach">
            <p className="contact-prompt">Get in touch</p>
            <div className="contact-actions">
              <ContactLine label="Email" href={contact.email ? `mailto:${contact.email}` : ""} icon={<IconMail />} />
              <ContactLine label="LinkedIn" href={contact.linkedin} icon={<IconIn />} />
            </div>
          </div>
          <p className="wordmark line-reveal" aria-hidden="true">
            <span className="mask-line">
              <span>Mikhail</span>
            </span>
          </p>
          <footer>
            <span>© 2026 Mikhail Myslitskiy</span>
            <span className="footer-note">Designed with curiosity and intention.</span>
          </footer>
        </section>
      </main>
    </>
  );
}

function ContactIcon({ label, href, children }) {
  if (!href) {
    return (
      <span className="rail-btn is-placeholder" title={`${label} is not public yet`}>
        {children}
        <span className="sr-only">{label}, not added yet</span>
      </span>
    );
  }
  return (
    <a className="rail-btn" href={href} aria-label={label} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {children}
    </a>
  );
}

function ContactLine({ label, href, icon }) {
  if (!href) {
    return (
      <span className="btn">
        {icon}
        {label}
      </span>
    );
  }
  return (
    <a className="btn" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {icon}
      {label}
    </a>
  );
}
