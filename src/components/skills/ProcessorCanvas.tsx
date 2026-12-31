"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { STUDIO_HDRI_PATH } from "@/lib/studioHdri";

const MODEL_PATH = "/models/unmarked_processor_cpu__socket_hp_lp_anim.glb";

interface ProcessorModelProps {
  scrollRef: React.MutableRefObject<number>;
  hoveredSide: number; // -1 = left, 0 = none, 1 = right
  hoveredIndex: number; // -1 = none, 0..5 = category index
  reducedMotion: boolean;
}

function ProcessorModel({
  scrollRef,
  hoveredSide,
  hoveredIndex,
  reducedMotion,
}: ProcessorModelProps) {
  const { scene, animations } = useGLTF(MODEL_PATH, "/draco/");
  const groupRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const pulseLightRef = useRef<THREE.PointLight>(null);
  const askBadgeRef = useRef<HTMLDivElement>(null);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);

  // References to independently movable nodes inspected from the GLB
  const partsRef = useRef<{
    cpu: THREE.Object3D | null;
    upper: THREE.Object3D | null;
    lever: THREE.Object3D | null;
    lower: THREE.Object3D | null;
    baseY: Record<string, number>;
  }>({ cpu: null, upper: null, lever: null, lower: null, baseY: {} });

  // Center & scale model cleanly once
  const { normalizedScale, centerOffset, boundingRadius } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const targetSize = 2.4;
    const scale = targetSize / maxDim;
    const scaledSize = size.clone().multiplyScalar(scale);
    // Include extra vertical margin for exploded-view separation
    const radius = scaledSize.length() * 0.5 + 0.35;
    return {
      normalizedScale: scale,
      centerOffset: center.multiplyScalar(-1),
      boundingRadius: radius,
    };
  }, [scene]);

  useEffect(() => {
    // Tune materials for brushed metallic reflections & roughness
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.isMeshStandardMaterial) {
          mat.envMapIntensity = 1.35;
          mat.needsUpdate = true;
        }
      }
    });

    // Locate the 4 inspected mechanical subtrees
    const cpu = scene.getObjectByName("CTRL_CPU_001_01") ?? null;
    const upper = scene.getObjectByName("MECH_SOCKET_SLIDER_001_03") ?? null;
    const lever = scene.getObjectByName("CTRL_SOCKET_LEVER_001_02") ?? null;
    const lower = scene.getObjectByName("CPU.Socket.Lower.LP.001") ?? null;

    partsRef.current = {
      cpu,
      upper,
      lever,
      lower,
      baseY: {
        cpu: cpu ? cpu.position.y : 0,
        upper: upper ? upper.position.y : 0,
        lever: lever ? lever.position.y : 0,
        lower: lower ? lower.position.y : 0,
      },
    };

    // Bind embedded animation "Installing CPU Into the Socket"
    if (animations && animations.length > 0) {
      const mixer = new THREE.AnimationMixer(scene);
      const action = mixer.clipAction(animations[0]);
      action.play();
      action.paused = true;
      mixerRef.current = mixer;
      actionRef.current = action;
    }

    return () => {
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
    };
  }, [scene, animations]);

  const { camera, size } = useThree();
  const smoothScrollRef = useRef(0);
  const smoothTiltRef = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const targetP = reducedMotion ? 0.65 : scrollRef.current;
    smoothScrollRef.current += (targetP - smoothScrollRef.current) * Math.min(1, dt * 8);
    const p = smoothScrollRef.current;

    const isNarrow = size.width < 768;
    const aspect = size.width / Math.max(1, size.height);

    // 1. Camera choreography across 0..1 scroll progress
    let camPos: [number, number, number] = [0, 1.8, 4.2];
    let lookAtY = 0;

    if (isNarrow) {
      // Mobile: fit entire processor (including exploded state) inside narrow viewport
      const fovRad = THREE.MathUtils.degToRad(38);
      const vFit = boundingRadius / Math.sin(fovRad * 0.5);
      const hFovHalf = Math.atan(Math.tan(fovRad * 0.5) * Math.max(aspect, 0.55));
      const hFit = boundingRadius / Math.sin(hFovHalf);
      const baseDist = Math.max(vFit, hFit) * 1.24;
      const azimuth = THREE.MathUtils.lerp(0.45, -0.35, p);
      const elev = THREE.MathUtils.lerp(0.36, 0.48, Math.sin(p * Math.PI));
      const dist = baseDist * (1.05 - THREE.MathUtils.smoothstep(p, 0, 0.2) * 0.05);
      camPos = [
        Math.sin(azimuth) * Math.cos(elev) * dist,
        Math.sin(elev) * dist,
        Math.cos(azimuth) * Math.cos(elev) * dist,
      ];
      lookAtY = 0.05;
    } else if (p < 0.2) {
      const k = p / 0.2;
      camPos = [
        THREE.MathUtils.lerp(1.5, 1.9, k),
        THREE.MathUtils.lerp(1.2, 2.0, k),
        THREE.MathUtils.lerp(3.6, 5.2, k),
      ];
    } else if (p < 0.4) {
      const k = (p - 0.2) / 0.2;
      camPos = [
        THREE.MathUtils.lerp(1.9, -1.6, k),
        THREE.MathUtils.lerp(2.0, 2.45, k),
        THREE.MathUtils.lerp(5.2, 5.5, k),
      ];
      lookAtY = THREE.MathUtils.lerp(0, 0.2, Math.sin(k * Math.PI));
    } else if (p < 0.6) {
      const k = (p - 0.4) / 0.2;
      camPos = [
        THREE.MathUtils.lerp(-1.6, 0, k),
        THREE.MathUtils.lerp(2.45, 2.25, k),
        THREE.MathUtils.lerp(5.5, 5.3, k),
      ];
    } else if (p < 0.85) {
      const k = (p - 0.6) / 0.25;
      camPos = [
        0,
        THREE.MathUtils.lerp(2.25, 2.65, k),
        THREE.MathUtils.lerp(5.3, 5.65, k),
      ];
    } else {
      const k = (p - 0.85) / 0.15;
      camPos = [
        0,
        THREE.MathUtils.lerp(2.65, 1.75, k),
        THREE.MathUtils.lerp(5.65, 3.8, k * k),
      ];
    }

    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(0, lookAtY, 0);

    // 2. Scrub embedded animation in 40-60% assembly phase
    if (mixerRef.current && actionRef.current) {
      const clipDur = actionRef.current.getClip().duration || 1;
      // Map 0.40..0.60 -> 0..clipDur (or reversed if before 0.40)
      const animNorm = THREE.MathUtils.clamp((p - 0.35) / 0.25, 0, 1);
      actionRef.current.time = animNorm * clipDur;
      mixerRef.current.update(0);
    }

    // 3. Exploded View vertical offsets (peak at 20-40%, smoothly seated by 55%)
    const explodeBell =
      p < 0.18
        ? 0
        : p < 0.35
        ? THREE.MathUtils.smoothstep(p, 0.18, 0.35)
        : p < 0.55
        ? 1 - THREE.MathUtils.smoothstep(p, 0.35, 0.55)
        : 0;

    const { cpu, upper, lever, lower, baseY } = partsRef.current;
    // Scale offset in model's native units (which are in meters ~0.01 scale)
    const unit = 0.018 * explodeBell;
    if (cpu) cpu.position.y = baseY.cpu + unit * 1.45;
    if (upper) upper.position.y = baseY.upper + unit * 0.72;
    if (lever) lever.position.y = baseY.lever + unit * 0.32;
    if (lower) lower.position.y = baseY.lower - unit * 0.35;

    // 4. Processor rotation (scroll rotation + subtle hover tilt toward selected skill category)
    if (groupRef.current) {
      const targetRotY = hoveredSide * 0.32 + (hoveredIndex >= 0 ? (hoveredIndex % 3 - 1) * 0.08 : 0);
      const targetRotX = hoveredIndex >= 0 ? (hoveredIndex % 3 - 1) * 0.1 : 0;
      smoothTiltRef.current.y += (targetRotY - smoothTiltRef.current.y) * Math.min(1, dt * 6);
      smoothTiltRef.current.x += (targetRotX - smoothTiltRef.current.x) * Math.min(1, dt * 6);

      groupRef.current.rotation.y = p * Math.PI * 0.85 + smoothTiltRef.current.y;
      groupRef.current.rotation.x = smoothTiltRef.current.x;
    }

    // 5. Moving studio spotlight (0-20% arrival sweep + 40-60% reflection sweep)
    if (spotRef.current) {
      const sweepX = Math.sin(p * Math.PI * 3 + state.clock.elapsedTime * 0.3) * 2.5;
      spotRef.current.position.set(sweepX, 4.5, 2.5);
      spotRef.current.intensity = THREE.MathUtils.lerp(18, 42, Math.min(1, p * 4));
    }

    // 6. Orange energy pulse right when assembly completes (~55-65%)
    if (pulseLightRef.current) {
      const pulseWindow = Math.exp(-Math.pow((p - 0.58) * 14, 2));
      const hoverBoost = hoveredIndex >= 0 ? 1.8 : 0;
      pulseLightRef.current.intensity = pulseWindow * 6.5 + hoverBoost;
    }

    // 7. Engraved "ASK" monogram visibility (45% -> 88%)
    if (askBadgeRef.current) {
      const askOp =
        p > 0.45 && p < 0.88
          ? Math.min(1, (p - 0.45) / 0.1) * Math.min(1, (0.88 - p) / 0.08)
          : 0;
      askBadgeRef.current.style.opacity = `${askOp * 0.85}`;
    }
  });

  return (
    <>
      <Environment files={STUDIO_HDRI_PATH} background={false} />
      <ambientLight intensity={0.18} />
      <spotLight
        ref={spotRef}
        position={[0, 4.5, 2.5]}
        angle={0.45}
        penumbra={0.85}
        intensity={25}
        color="#F5F5F2"
        castShadow
      />
      <pointLight
        ref={pulseLightRef}
        position={[0, 0.8, 0.4]}
        intensity={0}
        distance={5}
        color="#FF7548"
      />

      <group ref={groupRef}>
        <group scale={normalizedScale} position={centerOffset.clone().multiplyScalar(normalizedScale)}>
          <primitive object={scene} />
        </group>

        {/* Subtle Engraved ASK Monogram Overlay aligned on top surface */}
        <Html
          position={[0, 0.38, 0]}
          center
          distanceFactor={4.5}
          style={{ pointerEvents: "none" }}
        >
          <div
            ref={askBadgeRef}
            className="select-none font-display text-xs font-bold tracking-[0.35em] text-[#F5F5F2]/80 opacity-0 mix-blend-screen"
            style={{ textShadow: "0 0 12px rgba(255,117,72,0.55)" }}
          >
            ASK
          </div>
        </Html>
      </group>

      <ContactShadows
        position={[0, -0.75, 0]}
        opacity={0.55}
        scale={7}
        blur={2.4}
        far={3}
        color="#000000"
      />
    </>
  );
}

interface ProcessorCanvasProps {
  scrollRef: React.MutableRefObject<number>;
  hoveredSide: number;
  hoveredIndex: number;
  reducedMotion: boolean;
  isVisible?: boolean;
}

export default function ProcessorCanvas({
  scrollRef,
  hoveredSide,
  hoveredIndex,
  reducedMotion,
  isVisible = true,
}: ProcessorCanvasProps) {
  return (
    <Canvas
      shadows
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [1.4, 1.2, 4.2], fov: 38, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        powerPreference: "high-performance",
      }}
    >
      <Suspense fallback={null}>
        <ProcessorModel
          scrollRef={scrollRef}
          hoveredSide={hoveredSide}
          hoveredIndex={hoveredIndex}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL_PATH, "/draco/");
