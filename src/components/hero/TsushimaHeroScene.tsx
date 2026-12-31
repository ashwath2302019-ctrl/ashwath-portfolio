"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const LEAF_PATH = "/models/maple-leaf.glb";

/* -------------------------------------------------------------------------- */
/* EXTREMELY FINE, LOW-CONTRAST OUTER TOPOGRAPHIC HAIRLINES                   */
/* -------------------------------------------------------------------------- */
const contourVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const contourFrag = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uVelocity;
  uniform float uActive;
  uniform float uScroll;
  uniform float uIntro;
  uniform float uIsMobile;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    int octaves = uIsMobile > 0.5 ? 2 : 3;
    for (int i = 0; i < 3; i++) {
      if (i >= octaves) break;
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Strictly outer edges only, keeping center portrait & typography completely clear
    float sideMask = smoothstep(0.24, 0.44, abs(vUv.x - 0.5));
    float edgeMask =
      smoothstep(0.0, 0.06, vUv.x) *
      smoothstep(1.0, 0.94, vUv.x) *
      smoothstep(0.0, 0.08, vUv.y) *
      smoothstep(1.0, 0.92, vUv.y);

    vec2 mouseUv = uMouse * 0.5 + 0.5;
    vec2 dCur = vUv - mouseUv;
    float dist = length(dCur * vec2(1.5, 1.0));
    float speed = min(1.5, length(uVelocity) * 1.3);

    float wave = sin(dist * 20.0 - uTime * 3.2) * exp(-dist * 4.5) * uActive;
    vec2 bend = dCur * exp(-dist * dist * 6.0) * (0.045 + speed * 0.04) * uActive;

    vec2 warpedUv = vUv - bend + vec2(wave * 0.01, wave * 0.008);
    float elevation = fbm(warpedUv * vec2(2.8, 2.0) + vec2(uTime * 0.015, -uTime * 0.01));

    // Ultra-fine hairline contours
    float scaled = elevation * 9.5;
    float lineDist = abs(fract(scaled) - 0.5);
    float line = 1.0 - smoothstep(0.0, 0.014, lineDist);

    float alpha = line * sideMask * edgeMask * 0.11 * smoothstep(0.0, 0.85, uIntro) * (1.0 - uScroll * 0.9);
    if (alpha <= 0.003) discard;

    vec3 silver = vec3(0.62, 0.66, 0.72);
    vec3 orange = vec3(1.0, 0.459, 0.282);
    float orangeAccent = exp(-dist * 5.0) * uActive * (0.28 + speed * 0.35);
    vec3 col = mix(silver, orange, clamp(orangeAccent, 0.0, 0.5));

    gl_FragColor = vec4(col, alpha);
  }
`;

interface LeafState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  flutterFreq: number;
  flutterPhase: number;
  drag: number;
  layer: 0 | 1 | 2;
}

interface SceneContentProps {
  scrollRef: React.MutableRefObject<number>;
  impulseRef: React.MutableRefObject<{ x: number; y: number; strength: number }>;
  introProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}

function TsushimaSceneContent({
  scrollRef,
  impulseRef,
  introProgressRef,
  isMobile,
  reducedMotion,
}: SceneContentProps) {
  const { scene: leafScene } = useGLTF(LEAF_PATH, "/draco/");

  const contourMatRef = useRef<THREE.ShaderMaterial>(null);
  const dustRef = useRef<THREE.Points>(null);
  const leafInstRefs = useRef<Array<THREE.InstancedMesh | null>>([]);

  const { camera } = useThree();
  const mouseTarget = useRef(new THREE.Vector2(0, 0));
  const mouseSmooth = useRef(new THREE.Vector2(0, 0));
  const mouseVel = useRef(new THREE.Vector2(0, 0));
  const prevMouse = useRef(new THREE.Vector2(0, 0));
  const activeTargetRef = useRef(0);
  const activeSmoothRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const leafMeshes = useMemo(() => {
    const list: Array<{ geom: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial }> = [];
    const box = new THREE.Box3().setFromObject(leafScene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const normScale = 0.23 / Math.max(size.x, size.y, size.z, 0.001);

    leafScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const geom = mesh.geometry.clone();
        geom.scale(normScale, normScale, normScale);
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#DC2626"),
          emissive: new THREE.Color("#7F1D1D"),
          emissiveIntensity: 0.46,
          roughness: 0.48,
          metalness: 0.05,
          side: THREE.DoubleSide,
        });
        list.push({ geom, mat });
      }
    });
    return list;
  }, [leafScene]);

  const contourUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uActive: { value: 0 },
      uScroll: { value: 0 },
      uIntro: { value: 0 },
      uIsMobile: { value: isMobile ? 1 : 0 },
    }),
    [isMobile]
  );

  const leafCount = isMobile ? 12 : 30;
  const leavesRef = useRef<LeafState[]>([]);

  useMemo(() => {
    const arr: LeafState[] = [];
    for (let i = 0; i < leafCount; i++) {
      const layer: 0 | 1 | 2 = i % 5 === 0 ? 2 : i % 3 === 0 ? 0 : 1;
      arr.push({
        x: -6 + (i / leafCount) * 12,
        y: -2.0 + ((i * 73) % 100) / 23,
        z: layer === 0 ? -1.4 : layer === 1 ? 0.15 : 1.45,
        vx: 0.45 + (i % 5) * 0.12,
        vy: -0.14 - (i % 4) * 0.05,
        rx: (i * 1.3) % 6.28,
        ry: (i * 2.1) % 6.28,
        rz: (i * 0.7) % 6.28,
        vrx: (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 3) * 0.35),
        vry: 0.8 + (i % 4) * 0.3,
        vrz: (i % 2 === 0 ? -1 : 1) * (0.5 + (i % 3) * 0.25),
        scale: layer === 0 ? 0.55 : layer === 1 ? 0.92 : 1.35,
        flutterFreq: 2.0 + (i % 5) * 0.55,
        flutterPhase: i * 1.7,
        drag: 0.92 + (i % 3) * 0.02,
        layer,
      });
    }
    leavesRef.current = arr;
  }, [leafCount]);

  useEffect(() => {
    const palette = [
      new THREE.Color("#DC2626"),
      new THREE.Color("#881337"),
      new THREE.Color("#C2410C"),
      new THREE.Color("#B91C1C"),
    ];
    leafInstRefs.current.forEach((inst) => {
      if (!inst) return;
      for (let i = 0; i < leafCount; i++) {
        inst.setColorAt(i, palette[i % palette.length]);
      }
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    });
  }, [leafCount, leafMeshes]);

  const dustCount = isMobile ? 14 : 40;
  const dustPositions = useMemo(() => {
    const arr = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      arr[i * 3] = -4.5 + ((i * 71) % 100) * 0.09;
      arr[i * 3 + 1] = -1.8 + ((i * 43) % 100) * 0.04;
      arr[i * 3 + 2] = -1.2 + ((i * 29) % 10) * 0.2;
    }
    return arr;
  }, [dustCount]);

  useEffect(() => {
    if (reducedMotion || isMobile) return;

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      mouseTarget.current.set(nx, ny);
      activeTargetRef.current = 1;
    };

    const onLeave = () => {
      activeTargetRef.current = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion, isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const introP = reducedMotion ? 1 : introProgressRef.current;
    const heroScroll = Math.min(1, Math.max(0, scrollRef.current / 0.16));

    mouseVel.current.lerp(
      new THREE.Vector2(
        (mouseTarget.current.x - prevMouse.current.x) / Math.max(0.008, dt),
        (mouseTarget.current.y - prevMouse.current.y) / Math.max(0.008, dt)
      ),
      Math.min(1, dt * 8)
    );
    prevMouse.current.copy(mouseTarget.current);
    const cursorSpeed = Math.min(2.5, mouseVel.current.length() * 0.18);

    mouseSmooth.current.lerp(mouseTarget.current, Math.min(1, dt * 8));

    const effectiveActive = Math.min(
      1,
      Math.max(activeTargetRef.current, impulseRef.current.strength * 0.65)
    );
    activeSmoothRef.current +=
      (effectiveActive - activeSmoothRef.current) * Math.min(1, dt * 4);

    impulseRef.current.strength *= Math.pow(0.25, dt);

    const periodicGust = Math.pow(Math.max(0, Math.sin(t * 0.78)), 6.0);
    const openingGust =
      introP > 0.18 && introP < 0.5
        ? Math.sin(((introP - 0.18) / 0.32) * Math.PI) * 1.35
        : 0;
    const gustStrength =
      periodicGust * 0.9 +
      openingGust +
      heroScroll * 1.4 +
      cursorSpeed * 0.35 +
      impulseRef.current.strength;
    const windSpeed = 0.65 + gustStrength * 1.15;

    if (contourMatRef.current) {
      contourMatRef.current.uniforms.uTime.value = t;
      contourMatRef.current.uniforms.uMouse.value.copy(mouseSmooth.current);
      contourMatRef.current.uniforms.uVelocity.value.copy(mouseVel.current);
      contourMatRef.current.uniforms.uActive.value = activeSmoothRef.current;
      contourMatRef.current.uniforms.uScroll.value = heroScroll;
      contourMatRef.current.uniforms.uIntro.value = introP;
    }

    const camZ = 5.2 - introP * 0.18 - heroScroll * 0.75;
    camera.position.set(
      mouseSmooth.current.x * 0.06,
      mouseSmooth.current.y * 0.04,
      camZ
    );
    camera.lookAt(0, 0, 0);

    const leaves = leavesRef.current;
    const activeLeafLimit =
      introP < 0.15
        ? 1
        : introP < 0.45
        ? Math.ceil(leafCount * 0.45)
        : leafCount;

    for (let i = 0; i < leafCount; i++) {
      const l = leaves[i];
      if (!reducedMotion && i < activeLeafLimit) {
        const turbX = Math.sin(t * 1.3 + l.flutterPhase) * 0.35;
        const turbY = Math.cos(t * l.flutterFreq + l.flutterPhase) * 0.28;
        const layerSpeed = l.layer === 0 ? 0.55 : l.layer === 1 ? 1.0 : 1.45;

        l.vx +=
          (windSpeed * 0.85 * layerSpeed + turbX - l.vx) * (1 - l.drag) * 2.5;
        l.vy += (-0.16 + gustStrength * 0.14 + turbY - l.vy) * 0.08;

        const dx = l.x - mouseTarget.current.x * 4.2;
        const dy = l.y - mouseTarget.current.y * 2.2;
        const distSq = dx * dx + dy * dy;
        if (distSq < 1.8) {
          const f = (1 - distSq / 1.8) * (0.6 + cursorSpeed);
          l.vx += mouseVel.current.x * 0.08 * f;
          l.vy += mouseVel.current.y * 0.08 * f;
        }

        if (
          l.layer >= 1 &&
          Math.abs(l.x) < 1.15 &&
          l.y > -0.5 &&
          l.y < 1.35
        ) {
          l.vy += (l.y > 0.45 ? 0.42 : -0.42) * dt * 3.0;
          l.vx += 0.52 * dt;
        }

        l.x += l.vx * dt;
        l.y += l.vy * dt;

        l.rx += l.vrx * dt * (1 + gustStrength * 0.4);
        l.ry += l.vry * dt * (1 + gustStrength * 0.4);
        l.rz += l.vrz * dt;

        if (l.x > 6.2) {
          l.x = -6.2;
          l.y = -1.5 + ((i * 67) % 100) / 24;
        }
        if (l.y < -2.6) l.y = 2.4;
        if (l.y > 2.7) l.y = -2.2;
      }

      dummy.position.set(l.x, l.y, l.z);
      dummy.rotation.set(l.rx, l.ry, l.rz);
      dummy.scale.setScalar(i < activeLeafLimit ? l.scale : 0.0001);
      dummy.updateMatrix();

      leafInstRefs.current.forEach((inst) => {
        if (inst) inst.setMatrixAt(i, dummy.matrix);
      });
    }

    leafInstRefs.current.forEach((inst) => {
      if (inst) inst.instanceMatrix.needsUpdate = true;
    });

    if (dustRef.current && !reducedMotion) {
      const posAttr = dustRef.current.geometry.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let dx = posAttr.getX(i) + dt * windSpeed * 0.36;
        const dy = posAttr.getY(i) + Math.sin(t + i) * 0.002;
        if (dx > 4.8) dx = -4.8;
        posAttr.setXY(i, dx, dy);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <directionalLight position={[-4, 5, 3]} intensity={1.8} color="#F5F5F2" />
      <directionalLight position={[3, 1, -2]} intensity={0.6} color="#CBD5E1" />
      <ambientLight intensity={0.3} />

      {/* Extremely Fine Outer Topographic Contours */}
      <mesh position={[0, 0, -2.0]}>
        <planeGeometry args={[14, 8]} />
        <shaderMaterial
          ref={contourMatRef}
          vertexShader={contourVert}
          fragmentShader={contourFrag}
          uniforms={contourUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Crimson Maple Leaves */}
      {leafMeshes.map((lm, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => {
            leafInstRefs.current[idx] = el;
          }}
          args={[lm.geom, lm.mat, leafCount]}
        />
      ))}

      {/* Restrained Airborne Dust */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[dustPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#E2E8F0"
          size={0.02}
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </points>
    </>
  );
}

interface TsushimaHeroSceneProps {
  scrollRef: React.MutableRefObject<number>;
  impulseRef: React.MutableRefObject<{ x: number; y: number; strength: number }>;
  introProgressRef: React.MutableRefObject<number>;
  inView: boolean;
}

export default function TsushimaHeroScene({
  scrollRef,
  impulseRef,
  introProgressRef,
  inView,
}: TsushimaHeroSceneProps) {
  const [isMobile, setIsMobile] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [supported, setSupported] = React.useState(true);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    try {
      const c = document.createElement("canvas");
      if (!c.getContext("webgl2") && !c.getContext("webgl")) {
        setSupported(false);
      }
    } catch {
      setSupported(false);
    }
    return () => mq.removeEventListener("change", onMq);
  }, []);

  if (!supported) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 5.2], fov: 42, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          powerPreference: "high-performance",
        }}
      >
        <Suspense fallback={null}>
          <TsushimaSceneContent
            scrollRef={scrollRef}
            impulseRef={impulseRef}
            introProgressRef={introProgressRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(LEAF_PATH, "/draco/");
