import { Component, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

import { site } from '../../data/site';

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const FONT_URL = '/fonts/helvetiker_bold.typeface.json';
const CAM_Z = 9;

const clamp01 = (v) => Math.min(1, Math.max(0, v));

const easeOutQuint = (x) => 1 - Math.pow(1 - x, 5);

const easeOutQuart = (x) => 1 - Math.pow(1 - x, 4);

const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* error boundary                                                      */
/* ------------------------------------------------------------------ */

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/* ------------------------------------------------------------------ */
/* chrome material                                                     */
/* ------------------------------------------------------------------ */

const GLITCH_DECL = /* glsl */ `
uniform float uTime;
uniform float uGlitch;

float kHash(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}
`;

const GLITCH_BODY = /* glsl */ `
float kBand = floor((position.y + 3.0) * 7.0);
float kStep = floor(uTime * 14.0);
float kR = kHash(kBand + kStep * 17.0);
float kOn = step(0.78, kR) * uGlitch;

transformed.x += (kHash(kBand * 3.1 + kStep) - 0.5) * 1.6 * kOn;
transformed.z += (kR - 0.5) * 0.8 * kOn;
`;

function useChromeMaterial() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGlitch: { value: 0 },
    }),
    [],
  );

  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: '#f2f5fa',
      metalness: 1,
      roughness: 0.1,
      envMapIntensity: 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      iridescence: 1,
      iridescenceIOR: 1.8,
      iridescenceThicknessRange: [180, 720],
    });

    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uGlitch = uniforms.uGlitch;

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${GLITCH_DECL}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${GLITCH_BODY}`);
    };

    m.customProgramCacheKey = () => 'king-chrome-glitch';

    return m;
  }, [uniforms]);

  useEffect(() => () => material.dispose(), [material]);

  return { material, uniforms };
}

/* ------------------------------------------------------------------ */
/* environment lighting                                                */
/* ------------------------------------------------------------------ */

function EnvLights({ rig, animate }) {
  const sweep = useRef(null);
  const warm = useRef(null);
  const cool = useRef(null);

  useFrame(() => {
    if (!animate) return;

    const { t, mx } = rig.current;
    const c = (t - 1.4) / 6;
    const phase = c < 0 ? -1 : c % 1;

    if (sweep.current) {
      sweep.current.position.x = phase < 0 ? -30 : -16 + phase * 32;
    }

    if (warm.current) {
      warm.current.position.x = Math.sin(t * 0.35) * 5 + mx * 4;
    }

    if (cool.current) {
      cool.current.position.y = Math.cos(t * 0.3) * 2.5;
    }
  });

  return (
    <>
      <color attach="background" args={['#04050a']} />

      <Lightformer
        form="rect"
        intensity={2.4}
        color="#ffffff"
        position={[0, 6, 1]}
        scale={[14, 2.2, 1]}
      />

      <Lightformer
        form="rect"
        intensity={2}
        color="#ffffff"
        position={[0, 2, -8]}
        scale={[16, 6, 1]}
      />

      <group ref={sweep} position={[-30, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={7}
          color="#ffffff"
          position={[0, 0, 5]}
          scale={[1.6, 14, 1]}
        />
      </group>

      <group ref={cool} position={[0, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={3}
          color="#5ee7ff"
          position={[-8, 1, 2]}
          scale={[3, 9, 1]}
        />
      </group>

      <Lightformer
        form="rect"
        intensity={3}
        color="#ff5cd6"
        position={[8, -1, 3]}
        scale={[3, 9, 1]}
      />

      <group ref={warm} position={[0, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={2}
          color="#ffb36b"
          position={[0, -6, 3]}
          scale={[12, 1.5, 1]}
        />
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* KING wordmark                                                       */
/* ------------------------------------------------------------------ */

function Wordmark({ brand, progress, reduced, pointerRef, rig, fx, fxId, onReady }) {
  const font = useLoader(FontLoader, FONT_URL);
  const { material, uniforms } = useChromeMaterial();

  const groupRef = useRef(null);
  const meshRefs = useRef([]);
  const startRef = useRef(null);

  const mouse = useRef({
    x: 0,
    y: 0,
    lx: 0,
    ly: 0,
    kick: 0,
  });

  const layout = useMemo(() => {
    const opts = {
      font,
      size: 1,
      depth: 0.34,
      height: 0.34,
      curveSegments: 14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.025,
      bevelSegments: 6,
    };

    const ref = new TextGeometry('H', opts);
    ref.computeBoundingBox();

    const rb = ref.boundingBox;
    const capH = rb.max.y - rb.min.y;
    const yCenter = (rb.min.y + rb.max.y) / 2;

    ref.dispose();

    const chars = Array.from(brand).filter((ch) => ch.trim());

    const items = chars.map((ch) => {
      const g = new TextGeometry(ch, opts);

      g.computeBoundingBox();

      const b = g.boundingBox;
      const w = b.max.x - b.min.x;

      g.translate(
        -(b.min.x + b.max.x) / 2,
        -yCenter,
        -(b.min.z + b.max.z) / 2,
      );

      return { ch, g, w, x: 0 };
    });

    const gap = 0.1;

    const total =
      items.reduce((s, it) => s + it.w, 0) +
      gap * Math.max(0, items.length - 1);

    let cursor = -total / 2;

    items.forEach((it) => {
      it.x = cursor + it.w / 2;
      cursor += it.w + gap;
    });

    return {
      items,
      total: Math.max(total, 0.001),
      height: Math.max(capH, 0.001),
    };
  }, [font, brand]);

  useEffect(
    () => () => {
      layout.items.forEach((it) => it.g.dispose());
    },
    [layout],
  );

  useEffect(() => {
    onReady?.();
  }, [layout, onReady]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const { clock, camera, size } = state;

    if (startRef.current === null) {
      startRef.current = clock.elapsedTime;
    }

    const t = reduced ? 60 : clock.elapsedTime - startRef.current;
    const m = mouse.current;

    const tx = reduced ? 0 : pointerRef.current.x;
    const ty = reduced ? 0 : pointerRef.current.y;

    const k = 1 - Math.exp(-d * 4);

    m.x += (tx - m.x) * k;
    m.y += (ty - m.y) * k;

    const speed =
      Math.hypot(tx - m.lx, ty - m.ly) / Math.max(d, 0.001);

    m.lx = tx;
    m.ly = ty;

    m.kick = Math.min(
      0.45,
      Math.max(
        0,
        m.kick + Math.max(0, speed - 3) * d * 0.3 - d * 0.9,
      ),
    );

    const p = reduced ? 0 : clamp01(progress.get());

    const vh =
      2 *
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) *
      CAM_Z;

    const vw = (vh * size.width) / Math.max(size.height, 1);

    const fit = Math.min(
      (vw * 0.88) / layout.total,
      (vh * 0.46) / layout.height,
    );

    const bob = reduced ? 0 : 1;

    let intro = 0;

    const items = layout.items;

    for (let i = 0; i < items.length; i++) {
      const s = clamp01((t - 0.45 - i * 0.16) / 1.5);
      const e = easeOutQuint(s);

      if (s > 0 && s < 0.4) {
        intro = Math.max(intro, Math.sin((s / 0.4) * Math.PI));
      }

      const mesh = meshRefs.current[i];

      if (!mesh) continue;

      const inv = 1 - e;
      const dir = i % 2 ? 1 : -1;

      mesh.visible = s > 0;

      mesh.position.set(
        items[i].x * (1 + p * 0.35),
        inv * -0.7 + Math.sin(t * 0.7 + i * 1.3) * 0.012 * e * bob,
        -inv * 10,
      );

      mesh.rotation.set(
        inv * 0.9,
        dir * inv * 1.3 + Math.sin(t * 0.5 + i) * 0.03 * e * bob,
        dir * inv * 0.15,
      );

      mesh.scale.set(
        0.75 + 0.25 * e,
        0.45 + 0.55 * e,
        0.75 + 0.25 * e,
      );
    }

    const idle =
      !reduced && t > 4 && t % 8 > 7.7 ? 0.55 : 0;

    const glitch = clamp01(
      intro * 0.85 +
      idle +
      m.kick +
      smooth(0.45, 1, p) * 0.7,
    );

    uniforms.uGlitch.value = glitch;
    uniforms.uTime.value = clock.elapsedTime;

    const dolly = 1 - easeOutQuart(clamp01(t / 3.4));

    camera.position.set(
      m.x * 0.55,
      m.y * 0.28,
      CAM_Z + dolly * 4.5,
    );

    camera.lookAt(0, 0, 0);

    const g = groupRef.current;

    if (g) {
      g.position.set(0, p * 0.5, p * 4.2);

      g.rotation.set(
        -m.y * 0.1 - p * 0.35,
        m.x * 0.22,
        0,
      );

      g.scale.setScalar(fit * (1 + p * 0.2));
    }

    rig.current.t = t;
    rig.current.mx = m.x;

    const f = fx.current;

    if (f.wrap) {
      const on = glitch > 0.05;
      const want = on ? `url(#${fxId})` : 'none';

      if (f.state !== want) {
        f.wrap.style.filter = want;
        f.state = want;
      }

      if (on) {
        f.disp?.setAttribute('scale', String(glitch * 70));
        f.offR?.setAttribute('dx', String(glitch * 14));
        f.offB?.setAttribute('dx', String(-glitch * 14));
        f.noise?.setAttribute('seed', String(Math.floor(t * 14) % 50));
      }
    }
  });

  return (
    <group ref={groupRef}>
      {layout.items.map((it, i) => (
        <mesh
          key={`${i}-${it.ch}`}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          geometry={it.g}
          material={material}
          frustumCulled={false}
          visible={reduced}
        />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 3D scene                                                            */
/* ------------------------------------------------------------------ */

function KingScene({ brand, progress, reduced, pointerRef, rig, fx, fxId, onReady }) {
  return (
    <>
      <Environment frames={reduced ? 1 : Infinity} resolution={256}>
        <EnvLights rig={rig} animate={!reduced} />
      </Environment>

      <directionalLight position={[3, 5, 6]} intensity={0.5} />

      <Suspense fallback={null}>
        <Wordmark
          brand={brand}
          progress={progress}
          reduced={reduced}
          pointerRef={pointerRef}
          rig={rig}
          fx={fx}
          fxId={fxId}
          onReady={onReady}
        />
      </Suspense>

      {!reduced && (
        <Sparkles
          count={90}
          speed={0.25}
          opacity={0.55}
          size={2.4}
          scale={[16, 8, 8]}
          noise={0.6}
          color="#cfe6ff"
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* opening section                                                     */
/* ------------------------------------------------------------------ */

const RING_MASK =
  'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))';

const ringBase = {
  position: 'absolute',
  borderRadius: '50%',
  pointerEvents: 'none',
};

/* Open Project gate: easing, font, orbit ring and floating editing icons */

const GATE_EASE = [0.16, 1, 0.3, 1];
const GATE_EXIT_EASE = [0.76, 0, 0.24, 1];

const GATE_FONT =
  'Bahnschrift, "DIN Alternate", "DIN 1451 Std", Barlow, "Roboto Condensed", "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';

const ORBIT_PATH = 'M 20 200 A 480 112 0 1 1 980 200 A 480 112 0 1 1 20 200';

/* comet trail layers: dash length, stroke width, opacity (all share one head) */
const COMET_LAYERS = [
  { len: 28, w: 1.2, o: 0.35 },
  { len: 15, w: 2, o: 0.6 },
  { len: 6, w: 3, o: 0.95 },
];

const GATE_ICONS = [
  { name: 'clapper', x: 80, y: 14 },
  { name: 'play', x: 22, y: 18 },
  { name: 'sliders', x: 90, y: 52 },
  { name: 'color', x: 11, y: 76 },
  { name: 'crop', x: 84, y: 85 },
  { name: 'film', x: 12, y: 40 },
  { name: 'wave', x: 18, y: 89, wide: true },
  { name: 'export', x: 70, y: 90 },
];

function GateIcon({ name }) {
  const common = {
    viewBox: name === 'wave' ? '0 0 96 40' : '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    width: '100%',
    height: '100%',
    'aria-hidden': 'true',
    focusable: 'false',
  };

  switch (name) {
    case 'play':
      return (
        <svg {...common}>
          <path d="M14 8 L38 24 L14 40 Z" />
        </svg>
      );

    case 'clapper':
      return (
        <svg {...common}>
          <path d="M7 13 L41 6 L43 15 L9 22 Z" />
          <path d="M16 11.5 L20 18 M25 9.7 L29 16.2 M34 8 L38 14.5" />
          <rect x="7" y="23" width="36" height="19" rx="2" />
          <path d="M7 30 H43" />
        </svg>
      );

    case 'sliders':
      return (
        <svg {...common}>
          <path d="M6 12 H42 M6 24 H42 M6 36 H42" />
          <circle cx="18" cy="12" r="3.6" fill="#05070d" />
          <circle cx="30" cy="24" r="3.6" fill="#05070d" />
          <circle cx="14" cy="36" r="3.6" fill="#05070d" />
        </svg>
      );

    case 'color':
      return (
        <svg {...common} strokeWidth={1.2}>
          <circle cx="24" cy="17" r="11" fill="rgba(200,70,85,0.5)" />
          <circle cx="17" cy="29" r="11" fill="rgba(120,165,75,0.45)" />
          <circle cx="31" cy="29" r="11" fill="rgba(55,140,235,0.55)" />
        </svg>
      );

    case 'film':
      return (
        <svg {...common}>
          <rect x="7" y="7" width="34" height="34" rx="2" />
          <path d="M16 7 V41 M32 7 V41" />
          <path d="M7 16 H16 M7 24 H16 M7 32 H16 M32 16 H41 M32 24 H41 M32 32 H41" />
        </svg>
      );

    case 'crop':
      return (
        <svg {...common}>
          <path d="M6 16 V8 a2 2 0 0 1 2 -2 H16 M32 6 H40 a2 2 0 0 1 2 2 V16 M42 32 V40 a2 2 0 0 1 -2 2 H32 M16 42 H8 a2 2 0 0 1 -2 -2 V32" />
          <rect x="15" y="15" width="18" height="18" rx="1" />
        </svg>
      );

    case 'export':
      return (
        <svg {...common}>
          <path d="M18 15 H9 a1 1 0 0 0 -1 1 V40 a1 1 0 0 0 1 1 H33 a1 1 0 0 0 1 -1 V30" />
          <path d="M20 30 L40 9 M29 8 H41 V20" />
        </svg>
      );

    case 'wave':
      return (
        <svg {...common} strokeWidth={1.6}>
          {Array.from({ length: 31 }, (_, i) => {
            const hgt =
              3 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 30 + (i % 3) * 1.5;
            return <path key={i} d={`M${3 + i * 3} ${20 - hgt / 2} V${20 + hgt / 2}`} />;
          })}
        </svg>
      );

    default:
      return null;
  }
}

export function Opening() {
  const brand = String(site.brand || 'KING').toUpperCase();
  const reduced = !!useReducedMotion();

  const sectionRef = useRef(null);
  const enterBtnRef = useRef(null);
  const gateCanvasRef = useRef(null);

  const pointerRef = useRef({ x: 0, y: 0 });
  const rig = useRef({ t: 0, mx: 0 });
  const fx = useRef({ state: 'none' });

  const fxId = `king-fx-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const [gl, setGl] = useState(null);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [failed, setFailed] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    setGl(hasWebGL());
  }, []);

  /* lock page scroll while the Open Project screen is up */
  useEffect(() => {
    if (entered) return undefined;

    const body = document.body;
    const html = document.documentElement;
    const prevBody = body.style.overflow;
    const prevHtml = html.style.overflow;

    body.style.overflow = 'hidden';
    html.style.overflow = 'hidden';

    window.scrollTo(0, 0);

    return () => {
      body.style.overflow = prevBody;
      html.style.overflow = prevHtml;
    };
  }, [entered]);

  /* slow starfield for the Open Project screen (2D canvas, stops once removed) */
  useEffect(() => {
    const canvas = gateCanvasRef.current;

    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');

    if (!ctx) return undefined;

    let raf = 0;
    let w = 0;
    let h = 0;
    let stars = [];
    let last = performance.now();

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      w = canvas.clientWidth;
      h = canvas.clientHeight;

      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(Math.min(240, Math.max(90, (w * h) / 7500)));

      stars = Array.from({ length: count }, (_, i) => {
        const z = 0.25 + Math.random() * 0.75;
        const glint = i < 7;

        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: glint ? 1.1 + Math.random() * 0.6 : 0.35 + z * 0.95,
          a: glint ? 1 : 0.3 + z * 0.6,
          ph: Math.random() * Math.PI * 2,
          sp: 0.4 + Math.random() * 1.2,
          glint,
        };
      });
    };

    const render = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);

      last = now;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];

        if (!reduced) {
          st.x -= 7 * st.z * dt;
          st.y += 1.8 * st.z * dt;

          if (st.x < -6) st.x = w + 6;
          if (st.y > h + 6) st.y = -6;
        }

        const tw = reduced ? 1 : 0.72 + 0.28 * Math.sin((now / 1000) * st.sp + st.ph);

        ctx.globalAlpha = st.a * tw;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();

        if (st.glint) {
          const len = 7 + st.r * 5;

          ctx.globalAlpha = 0.55 * tw;
          ctx.strokeStyle = '#dbe9ff';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(st.x - len, st.y);
          ctx.lineTo(st.x + len, st.y);
          ctx.moveTo(st.x, st.y - len);
          ctx.lineTo(st.x, st.y + len);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
    };

    const frame = (now) => {
      if (!canvas.isConnected) return;

      render(now);

      if (!reduced) raf = requestAnimationFrame(frame);
    };

    const onResize = () => {
      build();

      if (reduced) render(performance.now());
    };

    build();
    raf = requestAnimationFrame(frame);

    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  useEffect(() => {
    const el = sectionRef.current;

    if (!el || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 },
    );

    io.observe(el);

    return () => io.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const stageOpacity = useTransform(
    scrollYProgress,
    [0, 0.7, 1],
    [1, 1, 0],
  );

  const stageY = useTransform(
    scrollYProgress,
    [0, 1],
    ['0%', '-8%'],
  );

  const ringsScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, 2.6],
  );

  const ringsOpacity = useTransform(
    scrollYProgress,
    [0, 0.8, 1],
    [1, 0.6, 0],
  );

  const streakOpacity = useTransform(
    scrollYProgress,
    [0, 0.35],
    [1, 0],
  );

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const sx = useSpring(mx, {
    stiffness: 60,
    damping: 20,
    mass: 0.6,
  });

  const sy = useSpring(my, {
    stiffness: 60,
    damping: 20,
    mass: 0.6,
  });

  const ringsShiftX = useTransform(sx, [-1, 1], [-22, 22]);
  const ringsShiftY = useTransform(sy, [-1, 1], [14, -14]);
  const ringsTilt = useTransform(sy, [-1, 1], [74, 62]);

  const onPointerMove = (e) => {
    if (reduced) return;

    const r = e.currentTarget.getBoundingClientRect();

    const x = Math.max(
      -1,
      Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1),
    );

    const y = Math.max(
      -1,
      Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1)),
    );

    pointerRef.current.x = x;
    pointerRef.current.y = y;

    mx.set(x);
    my.set(y);
  };

  const onPointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;

    mx.set(0);
    my.set(0);
  };

  /* the KING scene (canvas + intro clock) only starts after ENTER */
  const showCanvas = entered && gl === true && !failed;
  const domFallbackVisible = !(showCanvas && ready);

  return (
    <section
      id="opening"
      ref={sectionRef}
      className="opening"
      aria-label={`${brand} opening scene`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{
        position: 'relative',
        overflow: 'clip',
        minHeight: '100svh',
      }}
    >
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute' }}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id={fxId}
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={(el) => {
                fx.current.noise = el;
              }}
              type="fractalNoise"
              baseFrequency="0.004 0.28"
              numOctaves="1"
              seed="1"
              result="noise"
            />

            <feDisplacementMap
              ref={(el) => {
                fx.current.disp = el;
              }}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />

            <feColorMatrix
              in="displaced"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="chR"
            />

            <feColorMatrix
              in="displaced"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="chG"
            />

            <feColorMatrix
              in="displaced"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="chB"
            />

            <feOffset
              ref={(el) => {
                fx.current.offR = el;
              }}
              in="chR"
              dx="0"
              dy="0"
              result="chRo"
            />

            <feOffset
              ref={(el) => {
                fx.current.offB = el;
              }}
              in="chB"
              dx="0"
              dy="0"
              result="chBo"
            />

            <feBlend in="chRo" in2="chG" mode="screen" result="rg" />
            <feBlend in="rg" in2="chBo" mode="screen" />
          </filter>
        </defs>
      </svg>

      <motion.div
        className="opening-stage"
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100svh',
          opacity: stageOpacity,
          y: reduced ? 0 : stageY,
        }}
      >
        {/* everything below mounts on ENTER so its entrance animations start then */}

        {entered && (
          <>
            {/* atmospheric background */}

            <motion.div
              aria-hidden="true"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                delay: 1.1,
                duration: 2.2,
                ease: 'easeOut',
              }}
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'radial-gradient(ellipse 55% 38% at 50% 52%, rgba(120,160,255,0.16), transparent 70%),' +
                  'radial-gradient(ellipse 30% 22% at 62% 46%, rgba(255,90,214,0.07), transparent 70%)',
              }}
            />

            {/* orbital rings */}

            <motion.div
              className="rings"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                pointerEvents: 'none',
                x: reduced ? 0 : ringsShiftX,
                y: reduced ? 0 : ringsShiftY,
                scale: reduced ? 1 : ringsScale,
                opacity: ringsOpacity,
              }}
            >
              <motion.div
                style={{
                  position: 'relative',
                  width: 'min(130vmin, 1200px)',
                  height: 'min(130vmin, 1200px)',
                  rotateX: reduced ? 68 : ringsTilt,
                  transformPerspective: 1400,
                }}
              >
                <span
                  style={{
                    ...ringBase,
                    inset: 0,
                    border: '1px solid rgba(255,255,255,0.07)',
                  }}
                />

                <span
                  style={{
                    ...ringBase,
                    inset: '13%',
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                />

                <motion.span
                  animate={reduced ? undefined : { rotate: 360 }}
                  transition={{
                    duration: 26,
                    ease: 'linear',
                    repeat: Infinity,
                  }}
                  style={{
                    ...ringBase,
                    inset: 0,
                    background:
                      'conic-gradient(from 0deg, transparent 0 72%, rgba(190,215,255,0.55) 94%, transparent 100%)',
                    WebkitMask: RING_MASK,
                    mask: RING_MASK,
                  }}
                />

                <motion.span
                  animate={reduced ? undefined : { rotate: -360 }}
                  transition={{
                    duration: 38,
                    ease: 'linear',
                    repeat: Infinity,
                  }}
                  style={{
                    ...ringBase,
                    inset: '13%',
                    background:
                      'conic-gradient(from 180deg, transparent 0 78%, rgba(255,150,230,0.4) 95%, transparent 100%)',
                    WebkitMask: RING_MASK,
                    mask: RING_MASK,
                  }}
                />
              </motion.div>
            </motion.div>

            {/* WebGL KING wordmark */}

            <motion.div
              aria-hidden="true"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.8,
                ease: 'easeOut',
              }}
              ref={(el) => {
                fx.current.wrap = el;
              }}
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
              }}
            >
              {showCanvas && (
                <SceneBoundary onError={() => setFailed(true)}>
                  <Canvas
                    dpr={reduced ? [1, 1.25] : [1, 1.75]}
                    frameloop={inView && !reduced ? 'always' : 'demand'}
                    gl={{
                      antialias: true,
                      alpha: true,
                      powerPreference: 'high-performance',
                    }}
                    camera={{
                      position: [0, 0, CAM_Z + (reduced ? 0 : 4.5)],
                      fov: 32,
                      near: 0.1,
                      far: 80,
                    }}
                    style={{ pointerEvents: 'none' }}
                    onCreated={({ gl: renderer }) => {
                      renderer.setClearColor(0x000000, 0);
                      renderer.toneMappingExposure = 1.05;
                    }}
                  >
                    <KingScene
                      brand={brand}
                      progress={scrollYProgress}
                      reduced={reduced}
                      pointerRef={pointerRef}
                      rig={rig}
                      fx={fx}
                      fxId={fxId}
                      onReady={() => setReady(true)}
                    />
                  </Canvas>
                </SceneBoundary>
              )}
            </motion.div>

            {/* anamorphic light streak */}

            <motion.div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '12%',
                right: '12%',
                top: '50%',
                height: 2,
                pointerEvents: 'none',
                opacity: streakOpacity,
              }}
            >
              <motion.div
                initial={reduced ? false : { scaleX: 0, opacity: 0 }}
                animate={{
                  scaleX: 1,
                  opacity: 0.8,
                }}
                transition={{
                  delay: 1.6,
                  duration: 1.4,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  filter: 'blur(5px)',
                  mixBlendMode: 'screen',
                  background:
                    'linear-gradient(90deg, transparent, rgba(180,210,255,0.55) 50%, transparent)',
                }}
              />
            </motion.div>
          </>
        )}

        {/* accessible text and fallback */}

        <h1
          className="king"
          style={{
            position: 'absolute',
            inset: 0,
            margin: 0,
            display: 'grid',
            placeItems: 'center',
            pointerEvents: 'none',
            userSelect: 'none',
            fontSize: 'clamp(5rem, 30vw, 34rem)',
            fontWeight: 900,
            letterSpacing: '0.04em',
            lineHeight: 1,
            color: 'transparent',
            backgroundImage:
              'linear-gradient(180deg,#ffffff 0%,#9aa3b2 38%,#e8edf5 52%,#6c7585 70%,#d6dce8 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            opacity: entered && domFallbackVisible ? 1 : 0,
            transition: 'opacity 0.6s ease',
          }}
        >
          {brand}
        </h1>

        {/* vignette */}

        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.5) 100%),' +
              'linear-gradient(to bottom, transparent 75%, rgba(0,0,0,0.45))',
          }}
        />
      </motion.div>

      {/* OPEN PROJECT gate: shown first, removed after the click, never returns */}

      <AnimatePresence>
        {!entered && (
          <motion.div
            key="open-project-gate"
            role="dialog"
            aria-modal="true"
            aria-label="Open project"
            initial={false}
            exit={{
              opacity: 0,
              transition: {
                duration: reduced ? 0.2 : 1.1,
                delay: reduced ? 0 : 0.35,
                ease: GATE_EXIT_EASE,
              },
            }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 10000,
              background: '#000000',
              display: 'grid',
              placeItems: 'center',
              overflow: 'hidden',
            }}
          >
            {/* nebula dust (slow drift) */}

            <motion.div
              aria-hidden="true"
              animate={
                reduced
                  ? undefined
                  : { x: [0, -26, 0], y: [0, 16, 0], scale: [1.08, 1.15, 1.08] }
              }
              transition={{ duration: 60, ease: 'easeInOut', repeat: Infinity }}
              style={{
                position: 'absolute',
                inset: '-8%',
                pointerEvents: 'none',
                willChange: 'transform',
                transform: reduced ? 'scale(1.08)' : undefined,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(ellipse 38% 34% at 4% 96%, rgba(38,64,128,0.42), transparent 70%),' +
                    'radial-gradient(ellipse 30% 26% at 16% 88%, rgba(70,80,100,0.22), transparent 70%),' +
                    'radial-gradient(ellipse 32% 40% at 98% 18%, rgba(60,72,96,0.38), transparent 70%),' +
                    'radial-gradient(ellipse 26% 30% at 90% 62%, rgba(44,58,104,0.3), transparent 70%),' +
                    'radial-gradient(ellipse 14% 16% at 94% 86%, rgba(70,130,255,0.32), transparent 70%),' +
                    'radial-gradient(ellipse 30% 24% at 88% 100%, rgba(80,86,100,0.25), transparent 70%)',
                }}
              />

              <svg
                width="100%"
                height="100%"
                aria-hidden="true"
                focusable="false"
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 0.62,
                  WebkitMaskImage:
                    'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 38%, #000 100%)',
                  maskImage:
                    'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 38%, #000 100%)',
                }}
              >
                <defs>
                  <filter
                    id={`${fxId}-neb`}
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.0035 0.005"
                      numOctaves="4"
                      seed="7"
                    />
                    <feColorMatrix
                      type="matrix"
                      values="0 0 0 0 0.45  0 0 0 0 0.55  0 0 0 0 0.8  0 0 0 1.9 -0.75"
                    />
                  </filter>
                </defs>

                <rect width="100%" height="100%" filter={`url(#${fxId}-neb)`} />
              </svg>
            </motion.div>

            {/* stars */}

            <canvas
              ref={gateCanvasRef}
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            />

            {/* floating editing icons */}

            {GATE_ICONS.map((ic, i) => {
              const dur = 10 + ((i * 1.7) % 5);
              const delay = 0.8 + i * 1.3;

              return (
                <div
                  key={ic.name}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: `${ic.x}%`,
                    top: `${ic.y}%`,
                    width: ic.wide
                      ? 'clamp(4.2rem, 9.2vw, 8.4rem)'
                      : 'clamp(2.1rem, 4.6vw, 4.2rem)',
                    aspectRatio: ic.wide ? '2.4 / 1' : '1 / 1',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={false}
                    animate={
                      reduced
                        ? { opacity: 0.5 }
                        : {
                            opacity: [0, 0.7, 0.7, 0],
                            y: [14, -14],
                            rotate: [-4, 4],
                          }
                    }
                    transition={{
                      opacity: {
                        duration: dur,
                        times: [0, 0.18, 0.78, 1],
                        ease: 'easeInOut',
                        repeat: Infinity,
                        delay,
                      },
                      y: { duration: dur, ease: 'linear', repeat: Infinity, delay },
                      rotate: { duration: dur, ease: 'linear', repeat: Infinity, delay },
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      color: 'rgba(205,215,230,0.62)',
                      opacity: reduced ? 0.5 : 0,
                    }}
                  >
                    <GateIcon name={ic.name} />
                  </motion.div>
                </div>
              );
            })}

            {/* vignette */}

            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,0.55) 100%)',
              }}
            />

            {/* button + orbit */}

            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 2.4,
                      filter: 'blur(8px)',
                      transition: { duration: 0.9, ease: GATE_EXIT_EASE },
                    }
              }
              transition={{ duration: 1.4, ease: GATE_EASE }}
              style={{
                position: 'relative',
                fontSize: 'clamp(0.98rem, 2.1vw, 1.9rem)',
              }}
            >
              {/* orbiting ring with comet (behind the button) */}

              <motion.svg
                viewBox="0 0 1000 400"
                aria-hidden="true"
                focusable="false"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8, duration: 2.2, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: '22em',
                  height: '8.8em',
                  transform: 'translate(-50%, -50%)',
                  overflow: 'visible',
                  pointerEvents: 'none',
                }}
              >
                <defs>
                  <filter
                    id={`${fxId}-glow`}
                    x="-10%"
                    y="-40%"
                    width="120%"
                    height="180%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feGaussianBlur stdDeviation="2.4" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <g transform="rotate(-9 500 200)" filter={`url(#${fxId}-glow)`}>
                  <path
                    d={ORBIT_PATH}
                    pathLength="100"
                    fill="none"
                    stroke="rgba(90,160,255,0.3)"
                    strokeWidth="1.2"
                  />

                  {COMET_LAYERS.map((c) => (
                    <path
                      key={c.len}
                      d={ORBIT_PATH}
                      pathLength="100"
                      fill="none"
                      stroke="#7fc4ff"
                      strokeOpacity={c.o}
                      strokeWidth={c.w}
                      strokeLinecap="round"
                      strokeDasharray={`${c.len} ${100 - c.len}`}
                      strokeDashoffset={c.len}
                    >
                      {!reduced && (
                        <animate
                          attributeName="stroke-dashoffset"
                          from={c.len}
                          to={c.len - 100}
                          dur="12s"
                          repeatCount="indefinite"
                        />
                      )}
                    </path>
                  ))}

                  {!reduced && (
                    <circle r="4.5" cx="0" cy="0" fill="#eaf7ff">
                      <animateMotion
                        dur="12s"
                        repeatCount="indefinite"
                        path={ORBIT_PATH}
                      />
                    </circle>
                  )}
                </g>
              </motion.svg>

              <motion.button
                ref={enterBtnRef}
                type="button"
                aria-label="Open project"
                onClick={() => setEntered(true)}
                animate={reduced ? undefined : { y: [0, -9, 0] }}
                transition={{
                  y: { duration: 5.5, ease: 'easeInOut', repeat: Infinity },
                }}
                whileHover={
                  reduced
                    ? undefined
                    : { scale: 1.04, filter: 'brightness(1.12)', transition: { duration: 0.4 } }
                }
                whileTap={reduced ? undefined : { scale: 0.98, transition: { duration: 0.15 } }}
                style={{
                  position: 'relative',
                  zIndex: 1,
                  display: 'block',
                  width: '9.6em',
                  height: '7.8em',
                  padding: 0,
                  margin: 0,
                  border: 0,
                  background: 'transparent',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontFamily: GATE_FONT,
                  fontSize: 'inherit',
                  filter: 'brightness(1)',
                  WebkitTapHighlightColor: 'transparent',
                  outlineOffset: '0.6em',
                }}
              >
                {/* outer glow */}

                <motion.span
                  aria-hidden="true"
                  animate={reduced ? undefined : { opacity: [0.7, 1, 0.7], scale: [1, 1.08, 1] }}
                  transition={{ duration: 4.5, ease: 'easeInOut', repeat: Infinity }}
                  style={{
                    position: 'absolute',
                    inset: '-22%',
                    borderRadius: '50%',
                    pointerEvents: 'none',
                    background:
                      'radial-gradient(ellipse at 50% 50%, rgba(30,120,255,0.55) 0%, rgba(20,90,255,0.22) 42%, transparent 70%)',
                    filter: 'blur(14px)',
                  }}
                />

                {/* button face */}

                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '1.05em',
                    overflow: 'hidden',
                    pointerEvents: 'none',
                    background:
                      'radial-gradient(ellipse 70% 60% at 22% 18%, rgba(90,200,255,0.5), transparent 70%),' +
                      'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(110,215,255,0.4), transparent 70%),' +
                      'linear-gradient(180deg, #1c8cff 0%, #1272ea 40%, #0a58d8 72%, #0b4fc4 100%)',
                    boxShadow:
                      '0 0 2.6em rgba(30,120,255,0.55), 0 0 6em rgba(20,90,255,0.3), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(120,200,255,0.8), inset 0 0 1.2em rgba(120,200,255,0.32)',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 45%)',
                    }}
                  />
                </span>

                {/* top-edge highlight and light flare */}

                <motion.span
                  aria-hidden="true"
                  animate={reduced ? undefined : { opacity: [0.75, 1, 0.75] }}
                  transition={{ duration: 3.6, ease: 'easeInOut', repeat: Infinity }}
                  style={{
                    position: 'absolute',
                    left: '-60%',
                    right: '-60%',
                    top: '-0.5em',
                    height: '1em',
                    pointerEvents: 'none',
                    background:
                      'radial-gradient(ellipse at 50% 50%, rgba(150,215,255,0.95) 0%, rgba(80,170,255,0.4) 30%, transparent 68%)',
                    filter: 'blur(0.4em)',
                  }}
                />

                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '8%',
                    right: '8%',
                    top: '-1px',
                    height: 2,
                    pointerEvents: 'none',
                    background:
                      'linear-gradient(90deg, transparent, rgba(215,240,255,0.95) 50%, transparent)',
                  }}
                />

                {/* plus + label */}

                <span
                  style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.78em',
                    width: '100%',
                    height: '100%',
                  }}
                >
                  <svg
                    viewBox="0 0 40 40"
                    width="2.5em"
                    height="2.5em"
                    aria-hidden="true"
                    focusable="false"
                    style={{
                      display: 'block',
                      filter: 'drop-shadow(0 0 0.35em rgba(160,215,255,0.45))',
                    }}
                  >
                    <rect x="15" y="3" width="10" height="34" rx="3.2" fill="#e8f3ff" />
                    <rect x="3" y="15" width="34" height="10" rx="3.2" fill="#e8f3ff" />
                  </svg>

                  <span
                    style={{
                      fontSize: '1em',
                      fontWeight: 600,
                      lineHeight: 1,
                      letterSpacing: '0.07em',
                      whiteSpace: 'nowrap',
                      textTransform: 'uppercase',
                      textShadow: '0 1px 8px rgba(0,40,140,0.35)',
                    }}
                  >
                    Open Project
                  </span>
                </span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Opening;