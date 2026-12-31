"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { STUDIO_HDRI_PATH } from "@/lib/studioHdri";

const YT_MODEL_PATH = "/models/youtube-logo.glb";

const WAVE_BAR_COUNT = 72;

interface YouTubeModelProps {
  scrollRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

function YouTubeModel({
  scrollRef,
  velocityRef,
  reducedMotion,
}: YouTubeModelProps) {
  const { scene } = useGLTF(YT_MODEL_PATH, "/draco/");
  const logoGroupRef = useRef<THREE.Group>(null);
  const waveGroupRef = useRef<THREE.Group>(null);
  const waveInstRef = useRef<THREE.InstancedMesh>(null);
  const rimLightRef = useRef<THREE.SpotLight>(null);

  const { camera } = useThree();
  const smoothScrollRef = useRef(0);
  const mouseTarget = useRef({ x: 0, y: 0 });
  const mouseSmooth = useRef({ x: 0, y: 0 });
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { normalizedScale, centerOffset } = useMemo(() => {
    const box = new THREE.Box3();
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (
          mesh.name.toLowerCase().includes("shadow") ||
          mesh.name.toLowerCase().includes("plane")
        ) {
          mesh.visible = false;
        } else {
          box.expandByObject(mesh);
        }
      }
    });

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    return {
      normalizedScale: 2.2 / maxDim,
      centerOffset: center.multiplyScalar(-1),
    };
  }, [scene]);

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (!mesh.visible) return;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.isMeshStandardMaterial) {
          if (mat.name === "SSS_PlasticRough" || mesh.name.includes("BODY")) {
            mat.color.set("#D91822");
            mat.roughness = 0.18;
            mat.metalness = 0.25;
            mat.envMapIntensity = 1.65;
          } else {
            mat.color.set("#F5F5F2");
            mat.roughness = 0.2;
            mat.metalness = 0.1;
            mat.envMapIntensity = 1.3;
          }
          mat.needsUpdate = true;
        }
      }
    });
  }, [scene]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      reducedMotion
    ) {
      return;
    }
    const onMove = (e: PointerEvent) => {
      mouseTarget.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseTarget.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const targetP = reducedMotion ? 0.5 : scrollRef.current;
    smoothScrollRef.current +=
      (targetP - smoothScrollRef.current) * Math.min(1, dt * 8);
    const p = smoothScrollRef.current;

    mouseSmooth.current.x +=
      (mouseTarget.current.x - mouseSmooth.current.x) * Math.min(1, dt * 6);
    mouseSmooth.current.y +=
      (mouseTarget.current.y - mouseSmooth.current.y) * Math.min(1, dt * 6);

    // 1. Camera & Logo Choreography across 0..1
    let camPos: [number, number, number] = [0, 0.1, 4.2];
    let logoX = 0;
    let logoZ = 0;
    let rotY = 0;

    if (p < 0.2) {
      // 0-20%: Extreme macro shot pulling back
      const k = p / 0.2;
      camPos = [
        THREE.MathUtils.lerp(0.45, 0, k),
        THREE.MathUtils.lerp(0.18, 0.05, k),
        THREE.MathUtils.lerp(1.4, 4.2, k),
      ];
      rotY = THREE.MathUtils.lerp(0.5, 0, k);
    } else if (p < 0.4) {
      // 20-40%: 180-degree cinematic orbit
      const k = (p - 0.2) / 0.2;
      camPos = [0, 0.05, 4.2];
      rotY = k * Math.PI;
    } else if (p < 0.65) {
      // 40-65%: Move toward foreground over "44,000+" milestone
      const k = (p - 0.4) / 0.25;
      camPos = [0, 0.05, THREE.MathUtils.lerp(4.2, 3.65, k)];
      logoZ = THREE.MathUtils.lerp(0, 0.55, k);
      rotY = THREE.MathUtils.lerp(Math.PI, Math.PI * 2, k);
    } else if (p < 0.85) {
      // 65-85%: Glide smoothly toward the left
      const k = (p - 0.65) / 0.2;
      camPos = [0, 0.05, 3.85];
      logoX = THREE.MathUtils.lerp(0, -1.25, k);
      logoZ = THREE.MathUtils.lerp(0.55, 0.15, k);
      rotY = Math.PI * 2 + 0.22 * k;
    } else {
      // 85-100%: Return to center & accelerate into triangular play symbol
      const k = (p - 0.85) / 0.15;
      logoX = THREE.MathUtils.lerp(-1.25, 0, k);
      logoZ = THREE.MathUtils.lerp(0.15, 0, k);
      rotY = THREE.MathUtils.lerp(Math.PI * 2 + 0.22, Math.PI * 2, k);
      camPos = [0, 0, THREE.MathUtils.lerp(3.85, 0.65, k * k)];
    }

    camera.position.set(
      camPos[0] + mouseSmooth.current.x * 0.12,
      camPos[1] - mouseSmooth.current.y * 0.08,
      camPos[2]
    );
    camera.lookAt(logoX * 0.35, 0, 0);

    if (logoGroupRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.06;
      logoGroupRef.current.position.set(logoX, floatY, logoZ);
      logoGroupRef.current.rotation.y = rotY + mouseSmooth.current.x * 0.18;
      logoGroupRef.current.rotation.x = -mouseSmooth.current.y * 0.12;
    }

    // 2. Procedural 3D Red Audio Waveform orbiting around the logo (20-85%)
    const waveVis =
      p < 0.16
        ? 0
        : p < 0.26
        ? THREE.MathUtils.smoothstep(p, 0.16, 0.26)
        : p < 0.85
        ? 1
        : Math.max(0, 1 - (p - 0.85) / 0.1);

    if (waveGroupRef.current && waveInstRef.current) {
      waveGroupRef.current.position.set(logoX, 0, logoZ);
      waveGroupRef.current.visible = waveVis > 0.02;
      waveGroupRef.current.rotation.z = t * 0.12;

      const velBoost = Math.min(1.5, Math.abs(velocityRef.current) * 0.08);
      for (let i = 0; i < WAVE_BAR_COUNT; i++) {
        const angle = (i / WAVE_BAR_COUNT) * Math.PI * 2;
        const radius = 1.65;
        const amp =
          (0.18 +
            0.25 * Math.abs(Math.sin(angle * 4 + t * 2.2)) +
            velBoost * 0.35 * Math.abs(Math.cos(angle * 3 - t * 3))) *
          waveVis;
        dummy.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          Math.sin(angle * 2 + t) * 0.15
        );
        dummy.rotation.set(0, 0, angle + Math.PI / 2);
        dummy.scale.set(1, Math.max(0.05, amp * 3.2), 1);
        dummy.updateMatrix();
        waveInstRef.current.setMatrixAt(i, dummy.matrix);
      }
      waveInstRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Moving red rim light
    if (rimLightRef.current) {
      rimLightRef.current.position.set(
        Math.sin(t * 0.5 + p * 3) * 3.2,
        2.5,
        -2.0
      );
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        10,
        36,
        Math.min(1, p * 4)
      );
    }
  });

  return (
    <>
      <Environment files={STUDIO_HDRI_PATH} background={false} />
      <ambientLight intensity={0.14} />
      <spotLight
        position={[2.5, 4, 3.5]}
        angle={0.48}
        penumbra={0.85}
        intensity={26}
        color="#FFF5F5"
        castShadow
      />
      <spotLight
        ref={rimLightRef}
        position={[0, 2.5, -2]}
        angle={0.6}
        penumbra={0.9}
        intensity={22}
        color="#EF4444"
      />

      <group ref={logoGroupRef}>
        <group
          scale={normalizedScale}
          position={centerOffset.clone().multiplyScalar(normalizedScale)}
        >
          <primitive object={scene} />
        </group>
      </group>

      {/* Procedural 3D Audio Waveform Ring */}
      <group ref={waveGroupRef}>
        <instancedMesh
          ref={waveInstRef}
          args={[undefined, undefined, WAVE_BAR_COUNT]}
        >
          <boxGeometry args={[0.025, 0.22, 0.025]} />
          <meshStandardMaterial
            color="#EF4444"
            emissive="#B91C1C"
            emissiveIntensity={0.8}
            roughness={0.3}
          />
        </instancedMesh>
      </group>

      <ContactShadows
        position={[0, -1.1, 0]}
        opacity={0.55}
        scale={7}
        blur={2.4}
        far={3}
        color="#000000"
      />
    </>
  );
}

interface YouTube3DSceneProps {
  scrollRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

export default function YouTube3DScene({
  scrollRef,
  velocityRef,
  reducedMotion,
}: YouTube3DSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0.45, 0.18, 1.4], fov: 40, near: 0.05, far: 50 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        powerPreference: "high-performance",
      }}
    >
      <Suspense fallback={null}>
        <YouTubeModel
          scrollRef={scrollRef}
          velocityRef={velocityRef}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(YT_MODEL_PATH, "/draco/");
