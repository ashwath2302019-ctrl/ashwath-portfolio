"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { STUDIO_HDRI_PATH } from "@/lib/studioHdri";

const MOTOR_PATH = "/models/hub-motor.glb";

export type MotorLoadMode = "no_load" | "partial_load" | "full_load";

interface MotorSceneProps {
  scrollRef: React.MutableRefObject<number>;
  loadMode: MotorLoadMode;
  reducedMotion: boolean;
}

function HubMotorContent({
  scrollRef,
  loadMode,
  reducedMotion,
}: MotorSceneProps) {
  const { scene: motorScene } = useGLTF(MOTOR_PATH, "/draco/");

  const motorGroupRef = useRef<THREE.Group>(null);
  const fieldRingRef = useRef<THREE.Mesh>(null);
  const spotRef = useRef<THREE.SpotLight>(null);

  const { camera } = useThree();
  const smoothScrollRef = useRef(0.5);
  const mouseTarget = useRef({ x: 0, y: 0 });
  const mouseSmooth = useRef({ x: 0, y: 0 });

  const motorNorm = useMemo(() => {
    const cloned = motorScene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const scale = 2.25 / Math.max(size.x, size.y, size.z, 0.001);

    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = (mesh.material as THREE.MeshStandardMaterial)?.clone();
        if (mat) {
          mat.envMapIntensity = 1.5;
          mat.needsUpdate = true;
          mesh.material = mat;
        }
      }
    });

    return { scene: cloned, scale, offset: center.multiplyScalar(-1) };
  }, [motorScene]);

  const motorPartsRef = useRef<{
    cap: THREE.Object3D | null;
    rotor: THREE.Object3D | null;
    gears: THREE.Object3D | null;
    coil: THREE.Object3D | null;
    stator: THREE.Object3D | null;
    body: THREE.Object3D | null;
    shaft: THREE.Object3D | null;
    basePos: Map<THREE.Object3D, THREE.Vector3>;
  }>({
    cap: null,
    rotor: null,
    gears: null,
    coil: null,
    stator: null,
    body: null,
    shaft: null,
    basePos: new Map(),
  });

  useEffect(() => {
    const m = motorNorm.scene;
    const cap = m.getObjectByName("Shell-Cap.STEP_1_16") ?? null;
    const rotor = m.getObjectByName("RotorCup-Assembly.STEP_1_18") ?? null;
    const gears = m.getObjectByName("PlanetaryGear-Assembly.STEP_1_8") ?? null;
    const coil = m.getObjectByName("Coil-Rim.STEP_1_17") ?? null;
    const stator = m.getObjectByName("Stator Insul.STEP_1_7") ?? null;
    const body = m.getObjectByName("Shell-Body.STEP_1_6") ?? null;
    const shaft = m.getObjectByName("Shaft.STEP_1_15") ?? null;

    const basePos = new Map<THREE.Object3D, THREE.Vector3>();
    [cap, rotor, gears, coil, stator, body, shaft].forEach((p) => {
      if (p) basePos.set(p, p.position.clone());
    });

    motorPartsRef.current = { cap, rotor, gears, coil, stator, body, shaft, basePos };
  }, [motorNorm]);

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

  const [showAnnotations, setShowAnnotations] = useState(false);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const targetP = reducedMotion ? 0.75 : scrollRef.current;
    smoothScrollRef.current +=
      (targetP - smoothScrollRef.current) * Math.min(1, dt * 8);
    const p = smoothScrollRef.current;

    mouseSmooth.current.x +=
      (mouseTarget.current.x - mouseSmooth.current.x) * Math.min(1, dt * 6);
    mouseSmooth.current.y +=
      (mouseTarget.current.y - mouseSmooth.current.y) * Math.min(1, dt * 6);

    const annVis = p > 0.7 && p < 0.85;
    if (annVis !== showAnnotations) setShowAnnotations(annVis);

    if (motorGroupRef.current) {
      const orbitY =
        p < 0.7
          ? ((p - 0.5) / 0.2) * Math.PI * 0.85
          : p < 0.85
          ? Math.PI * 0.85 + ((p - 0.7) / 0.15) * 0.4
          : Math.PI * 1.25;
      motorGroupRef.current.rotation.y = orbitY + mouseSmooth.current.x * 0.18;
      motorGroupRef.current.rotation.x = 0.22 - mouseSmooth.current.y * 0.1;

      const explode =
        p < 0.7
          ? 0
          : p < 0.78
          ? THREE.MathUtils.smoothstep(p, 0.7, 0.78)
          : p < 0.86
          ? 1 - THREE.MathUtils.smoothstep(p, 0.82, 0.88)
          : 0;

      const mp = motorPartsRef.current;
      const sep = 0.035 * explode;
      const applyOffset = (obj: THREE.Object3D | null, dz: number) => {
        if (!obj) return;
        const base = mp.basePos.get(obj);
        if (base) obj.position.set(base.x, base.y, base.z + dz);
      };
      applyOffset(mp.cap, sep * 1.6);
      applyOffset(mp.rotor, sep * 0.85);
      applyOffset(mp.gears, sep * 0.3);
      applyOffset(mp.coil, -sep * 0.35);
      applyOffset(mp.body, -sep * 1.0);
      applyOffset(mp.shaft, -sep * 1.5);

      if (p > 0.82 && !reducedMotion) {
        const speedMult =
          loadMode === "no_load"
            ? 4.2
            : loadMode === "partial_load"
            ? 2.4
            : 1.1;
        const exitSlow = p > 0.95 ? Math.max(0, 1 - (p - 0.95) / 0.05) : 1;
        if (mp.rotor) mp.rotor.rotation.z += dt * speedMult * exitSlow;
        if (mp.gears) mp.gears.rotation.z -= dt * speedMult * 1.4 * exitSlow;
      }
    }

    if (fieldRingRef.current) {
      fieldRingRef.current.visible = p > 0.84 && p < 0.96;
      fieldRingRef.current.rotation.z = t * 1.5;
    }

    let camPos: [number, number, number] = [0.35, 0.55, 3.9];
    if (p >= 0.95) {
      const k = (p - 0.95) / 0.05;
      camPos = [0, 0.2, THREE.MathUtils.lerp(4.1, 1.45, k)];
    } else if (p >= 0.7) {
      camPos = [0.25, 0.5, 4.1];
    }
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(0, 0.1, 0);

    if (spotRef.current) {
      spotRef.current.position.x = Math.sin(p * Math.PI * 3 + t * 0.3) * 2.5;
    }
  });

  return (
    <>
      <Environment files={STUDIO_HDRI_PATH} background={false} />
      <ambientLight intensity={0.18} />
      <spotLight
        ref={spotRef}
        position={[0, 4.2, 3.0]}
        angle={0.48}
        penumbra={0.85}
        intensity={28}
        color="#F5F5F2"
        castShadow
      />
      <spotLight
        position={[-2.5, 2.2, -2.5]}
        angle={0.55}
        penumbra={0.9}
        intensity={16}
        color="#FF7548"
      />

      <group ref={motorGroupRef}>
        <group
          scale={motorNorm.scale}
          position={motorNorm.offset.clone().multiplyScalar(motorNorm.scale)}
        >
          <primitive object={motorNorm.scene} />
        </group>

        {showAnnotations && (
          <>
            <Html position={[0.7, 0.75, 0]} center distanceFactor={5}>
              <div className="pointer-events-none whitespace-nowrap rounded border border-[#FF7548]/50 bg-[#08090B]/85 px-2 py-0.5 font-mono text-[9px] text-[#FF7548]">
                ROTOR &amp; MAGNETS
              </div>
            </Html>
            <Html position={[-0.75, -0.55, 0]} center distanceFactor={5}>
              <div className="pointer-events-none whitespace-nowrap rounded border border-[#FF7548]/50 bg-[#08090B]/85 px-2 py-0.5 font-mono text-[9px] text-[#FF7548]">
                STATOR &amp; PLANETARY GEARS
              </div>
            </Html>
          </>
        )}
      </group>

      <mesh ref={fieldRingRef} visible={false}>
        <torusGeometry args={[1.38, 0.012, 12, 64]} />
        <meshBasicMaterial color="#FF7548" transparent opacity={0.45} />
      </mesh>

      <ContactShadows
        position={[0, -1.05, 0]}
        opacity={0.5}
        scale={7}
        blur={2.4}
        far={3}
        color="#000000"
      />
    </>
  );
}

interface Experience3DSceneProps {
  scrollRef: React.MutableRefObject<number>;
  loadMode: MotorLoadMode;
  reducedMotion: boolean;
  inView: boolean;
}

export default function Experience3DScene({
  scrollRef,
  loadMode,
  reducedMotion,
  inView,
}: Experience3DSceneProps) {
  return (
    <Canvas
      frameloop={inView ? "always" : "never"}
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0.35, 0.55, 3.9], fov: 38, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        powerPreference: "high-performance",
      }}
    >
      <Suspense fallback={null}>
        <HubMotorContent
          scrollRef={scrollRef}
          loadMode={loadMode}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MOTOR_PATH, "/draco/");
