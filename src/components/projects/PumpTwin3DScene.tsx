"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { STUDIO_HDRI_PATH } from "@/lib/studioHdri";

const PUMP_PATH = "/models/industrial-pump.glb";

export type PumpOperatingMode = "normal" | "warning" | "fault";

const twinWireVert = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const twinWireFrag = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec3 vWorldPos;

  void main() {
    if (uOpacity <= 0.01) discard;
    float scan = exp(-pow((vWorldPos.y - sin(uTime * 1.2) * 0.8) * 5.0, 2.0));
    vec3 col = mix(uColor, vec3(1.0, 0.459, 0.282), scan * 0.35);
    gl_FragColor = vec4(col, uOpacity * (0.32 + scan * 0.35));
  }
`;

interface PumpSceneProps {
  scrollRef: React.MutableRefObject<number>;
  mode: PumpOperatingMode;
  reducedMotion: boolean;
}

function PumpSceneContent({ scrollRef, mode, reducedMotion }: PumpSceneProps) {
  const { scene } = useGLTF(PUMP_PATH, "/draco/");

  const physicalGroupRef = useRef<THREE.Group>(null);
  const twinGroupRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);

  const { camera, size } = useThree();
  const smoothScrollRef = useRef(0);
  const camPosVec = useMemo(() => new THREE.Vector3(), []);
  const lookTargetVec = useMemo(() => new THREE.Vector3(), []);

  // Normalize pump uniformly once from its actual bounding box
  const {
    physicalScene,
    twinGeoms,
    normalizedScale,
    centerOffset,
    boundingRadius,
  } = useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const boxSize = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(boxSize);
    box.getCenter(center);

    const maxDim = Math.max(boxSize.x, boxSize.y, boxSize.z, 0.001);
    const scale = 2.0 / maxDim;

    // Bounding sphere radius in normalized world units (accounting for rotation)
    const scaledSize = boxSize.clone().multiplyScalar(scale);
    const radius = scaledSize.length() * 0.5;

    const geoms: Array<{ geom: THREE.BufferGeometry; matrix: THREE.Matrix4 }> =
      [];
    cloned.updateMatrixWorld(true);

    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const origMat = mesh.material as THREE.MeshStandardMaterial;
        if (origMat) {
          const mat = origMat.clone();
          // Preserve realistic industrial material colors without overexposure
          mat.envMapIntensity = 0.85;
          mat.roughness = Math.max(mat.roughness ?? 0.4, 0.28);
          mat.needsUpdate = true;
          mesh.material = mat;
        }
        if (mesh.geometry) {
          geoms.push({ geom: mesh.geometry, matrix: mesh.matrixWorld.clone() });
        }
      }
    });

    return {
      physicalScene: cloned,
      twinGeoms: geoms,
      normalizedScale: scale,
      centerOffset: center.multiplyScalar(-1),
      boundingRadius: radius,
    };
  }, [scene]);

  const twinMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: twinWireVert,
        fragmentShader: twinWireFrag,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#7DD3FC") },
        },
        wireframe: true,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => twinMat.dispose();
  }, [twinMat]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const isNarrow = size.width < 768;
    const aspect = size.width / Math.max(1, size.height);

    const targetP = reducedMotion ? 0.78 : scrollRef.current;
    const smoothRate = isNarrow ? 14 : 7.5;
    smoothScrollRef.current +=
      (targetP - smoothScrollRef.current) * Math.min(1, dt * smoothRate);
    const p = smoothScrollRef.current;

    twinMat.uniforms.uTime.value = t;

    // Digital Twin split:
    // - Mobile: activates early (15%-45%) while canvas is onscreen, merges 85%-100%
    // - Desktop: preserved exactly (60%-92% split, 92%-100% merge)
    const split = isNarrow
      ? p < 0.15
        ? 0
        : p < 0.42
        ? THREE.MathUtils.smoothstep(p, 0.15, 0.42)
        : p < 0.85
        ? 1
        : 1 - THREE.MathUtils.smoothstep(p, 0.85, 1.0)
      : p < 0.6
      ? 0
      : p < 0.72
      ? THREE.MathUtils.smoothstep(p, 0.6, 0.72)
      : p < 0.92
      ? 1
      : 1 - THREE.MathUtils.smoothstep(p, 0.92, 1.0);

    const splitOffset = (isNarrow ? 0.72 : 1.08) * split;

    // Controlled three-quarter model orientation (never turns edge-on)
    const modelRotY = -0.22 + Math.sin(p * Math.PI) * 0.14;

    if (physicalGroupRef.current) {
      physicalGroupRef.current.position.set(-splitOffset, isNarrow ? -0.05 : -0.25, 0);
      physicalGroupRef.current.rotation.set(0, modelRotY, 0);
      physicalGroupRef.current.scale.setScalar(1);
    }
    if (twinGroupRef.current) {
      twinGroupRef.current.visible = split > 0.02;
      twinGroupRef.current.position.set(splitOffset, isNarrow ? -0.05 : -0.25, 0);
      twinGroupRef.current.rotation.set(0, modelRotY, 0);
      twinGroupRef.current.scale.setScalar(1);
    }

    twinMat.uniforms.uOpacity.value = split;
    if (mode === "normal") twinMat.uniforms.uColor.value.set("#7DD3FC");
    else if (mode === "warning") twinMat.uniforms.uColor.value.set("#FBBF24");
    else twinMat.uniforms.uColor.value.set("#F87171");

    // Compute stable camera distance fitted to bounding box + aspect ratio
    const fovRad = THREE.MathUtils.degToRad(38);
    const vFitDist = boundingRadius / Math.sin(fovRad * 0.5);
    const hFovHalf = Math.atan(Math.tan(fovRad * 0.5) * Math.max(aspect, 0.5));
    const hFitDist = (boundingRadius + splitOffset * 0.95) / Math.sin(hFovHalf);
    const fitPad = isNarrow ? 1.06 : 1.18;
    const baseDist = Math.max(vFitDist * fitPad, hFitDist * 1.12, isNarrow ? 3.5 : 3.85);

    // Subtle, continuous camera distance modulation (no abrupt jumps)
    const introEase = THREE.MathUtils.smoothstep(p, 0.0, 0.16);
    const outroEase = THREE.MathUtils.smoothstep(p, 0.9, 1.0);
    const dist =
      baseDist *
      (1.06 - introEase * 0.06 + split * 0.08 - outroEase * 0.04);

    // Controlled three-quarter orbit (stays within [-0.36, +0.42] rad)
    const orbitMax = isNarrow ? 0.2 : 0.42;
    const orbitAzimuth =
      THREE.MathUtils.lerp(orbitMax, -orbitMax * 0.75, p) * (1 - split * 0.65);
    const orbitElevation = THREE.MathUtils.lerp(0.24, 0.3, Math.sin(p * Math.PI));

    const targetY = isNarrow ? -0.05 : -0.22;
    lookTargetVec.set(0, targetY, 0);

    camPosVec.set(
      Math.sin(orbitAzimuth) * Math.cos(orbitElevation) * dist,
      targetY + Math.sin(orbitElevation) * dist,
      Math.cos(orbitAzimuth) * Math.cos(orbitElevation) * dist
    );

    camera.position.lerp(camPosVec, Math.min(1, dt * 8));
    camera.lookAt(lookTargetVec);

    if (spotRef.current) {
      spotRef.current.position.x = Math.sin(p * Math.PI * 1.5 + t * 0.25) * 2.2;
    }
  });

  return (
    <>
      <Environment files={STUDIO_HDRI_PATH} background={false} />
      <ambientLight intensity={0.16} />
      <spotLight
        ref={spotRef}
        position={[1.5, 4.0, 3.2]}
        angle={0.45}
        penumbra={0.85}
        intensity={16}
        color="#F5F5F2"
        castShadow
      />
      <spotLight
        position={[-2.5, 2.0, -2.0]}
        angle={0.55}
        penumbra={0.9}
        intensity={10}
        color="#FF7548"
      />

      {/* Standalone Centrifugal Pump (uniform scale only) */}
      <group ref={physicalGroupRef} position={[0, -0.25, 0]}>
        <group
          scale={normalizedScale}
          position={centerOffset.clone().multiplyScalar(normalizedScale)}
        >
          <primitive object={physicalScene} />
        </group>

        {/* Restrained Orange Sensor Indicators */}
        <mesh position={[-0.35, 0.35, 0.45]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshBasicMaterial color="#FF7548" />
        </mesh>
        <mesh position={[0.4, -0.1, 0.45]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshBasicMaterial color="#FF7548" />
        </mesh>
      </group>

      {/* Aligned Silver-Blue Wireframe Digital Twin Replica */}
      <group ref={twinGroupRef} position={[0, -0.25, 0]} visible={false}>
        <group
          scale={normalizedScale}
          position={centerOffset.clone().multiplyScalar(normalizedScale)}
        >
          {twinGeoms.map((item, i) => (
            <mesh
              key={i}
              geometry={item.geom}
              material={twinMat}
              matrixAutoUpdate={false}
              matrix={item.matrix}
            />
          ))}
        </group>
      </group>

      <ContactShadows
        position={[0, -1.25, 0]}
        opacity={0.45}
        scale={7.5}
        blur={2.4}
        far={3}
        color="#000000"
      />
    </>
  );
}

interface PumpTwin3DSceneProps {
  scrollRef: React.MutableRefObject<number>;
  mode: PumpOperatingMode;
  reducedMotion: boolean;
  isVisible?: boolean;
}

export default function PumpTwin3DScene({
  scrollRef,
  mode,
  reducedMotion,
  isVisible = true,
}: PumpTwin3DSceneProps) {
  return (
    <Canvas
      shadows
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [1.5, 0.9, 4.4], fov: 38, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.92,
        powerPreference: "high-performance",
      }}
    >
      <Suspense fallback={null}>
        <PumpSceneContent
          scrollRef={scrollRef}
          mode={mode}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(PUMP_PATH, "/draco/");
