"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Line, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { STUDIO_HDRI_PATH } from "@/lib/studioHdri";

const SOLAR_MODEL_PATH = "/models/solar-panel.glb";

export type SolarCondition = "normal" | "shading" | "overheating";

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
  uniform vec3 uScanColor;
  varying vec3 vWorldPos;

  void main() {
    if (uOpacity <= 0.01) discard;
    float scan = exp(-pow((vWorldPos.x - sin(uTime * 1.4) * 1.4) * 4.5, 2.0));
    vec3 col = mix(uColor, uScanColor, scan * 0.85);
    gl_FragColor = vec4(col, uOpacity * (0.45 + scan * 0.55));
  }
`;

interface SolarSceneProps {
  scrollRef: React.MutableRefObject<number>;
  condition: SolarCondition;
  reducedMotion: boolean;
}

function SolarSceneContent({
  scrollRef,
  condition,
  reducedMotion,
}: SolarSceneProps) {
  const { scene } = useGLTF(SOLAR_MODEL_PATH, "/draco/");
  const physicalGroupRef = useRef<THREE.Group>(null);
  const twinGroupRef = useRef<THREE.Group>(null);
  const sunLightRef = useRef<THREE.SpotLight>(null);
  const goldLightRef = useRef<THREE.SpotLight>(null);
  const packetARef = useRef<THREE.Mesh>(null);
  const packetBRef = useRef<THREE.Mesh>(null);

  const { camera } = useThree();
  const smoothScrollRef = useRef(0);

  // Clone physical model + build wireframe geometry directly from the GLB
  const { physicalScene, twinGeometries, normalizedScale, centerOffset } =
    useMemo(() => {
      const cloned = scene.clone(true);
      const box = new THREE.Box3().setFromObject(cloned);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const scale = 2.4 / maxDim;

      const geoms: THREE.BufferGeometry[] = [];
      cloned.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          if (mesh.material) {
            const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
            mat.envMapIntensity = 1.45;
            mat.needsUpdate = true;
            mesh.material = mat;
          }
          if (mesh.geometry) {
            geoms.push(mesh.geometry);
          }
        }
      });

      return {
        physicalScene: cloned,
        twinGeometries: geoms,
        normalizedScale: scale,
        centerOffset: center.multiplyScalar(-1),
      };
    }, [scene]);

  const twinShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: twinWireVert,
        fragmentShader: twinWireFrag,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#38BDF8") },
          uScanColor: { value: new THREE.Color("#FF7548") },
        },
        wireframe: true,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      twinShaderMat.dispose();
    };
  }, [twinShaderMat]);

  const linkCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.15, 0.15, 0),
        new THREE.Vector3(0, 0.65, 0.25),
        new THREE.Vector3(1.15, 0.15, 0),
      ]),
    []
  );
  const linkPoints = useMemo(() => linkCurve.getPoints(36), [linkCurve]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const targetP = reducedMotion ? 0.7 : scrollRef.current;
    smoothScrollRef.current +=
      (targetP - smoothScrollRef.current) * Math.min(1, dt * 8);
    const p = smoothScrollRef.current;

    twinShaderMat.uniforms.uTime.value = state.clock.elapsedTime;

    // 1. Camera choreography across 0..1
    let camPos: [number, number, number] = [0.7, 0.55, 1.8];
    if (p < 0.2) {
      const k = p / 0.2;
      camPos = [
        THREE.MathUtils.lerp(0.75, 1.2, k),
        THREE.MathUtils.lerp(0.55, 1.45, k),
        THREE.MathUtils.lerp(1.55, 3.6, k),
      ];
    } else if (p < 0.4) {
      const k = (p - 0.2) / 0.2;
      camPos = [
        THREE.MathUtils.lerp(1.2, -0.8, k),
        THREE.MathUtils.lerp(1.45, 1.65, k),
        THREE.MathUtils.lerp(3.6, 4.1, k),
      ];
    } else if (p < 0.6) {
      const k = (p - 0.4) / 0.2;
      camPos = [
        THREE.MathUtils.lerp(-0.8, 0, k),
        THREE.MathUtils.lerp(1.65, 1.55, k),
        THREE.MathUtils.lerp(4.1, 4.7, k),
      ];
    } else if (p < 0.85) {
      camPos = [0, 1.5, 4.65];
    } else {
      const k = (p - 0.85) / 0.15;
      camPos = [
        0,
        THREE.MathUtils.lerp(1.5, 1.25, k),
        THREE.MathUtils.lerp(4.65, 3.4, k),
      ];
    }

    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(0, 0, 0);

    // 2. Physical & Digital Twin Separation (40-85%) and Convergence (85-100%)
    const split =
      p < 0.4
        ? 0
        : p < 0.54
        ? THREE.MathUtils.smoothstep(p, 0.4, 0.54)
        : p < 0.85
        ? 1
        : 1 - THREE.MathUtils.smoothstep(p, 0.85, 0.96);

    const rotY = p * Math.PI * 0.45;
    if (physicalGroupRef.current) {
      physicalGroupRef.current.position.x = -1.25 * split;
      physicalGroupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
      physicalGroupRef.current.rotation.y = rotY;
    }

    if (twinGroupRef.current) {
      twinGroupRef.current.position.x = 1.25 * split;
      twinGroupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8 + 0.6) * 0.04;
      twinGroupRef.current.rotation.y = rotY;
    }

    twinShaderMat.uniforms.uOpacity.value = split;

    // 3. Condition-reactive studio lighting & twin color
    if (sunLightRef.current) {
      const sweepX = Math.sin(p * Math.PI * 2 + state.clock.elapsedTime * 0.35) * 2.4;
      sunLightRef.current.position.set(sweepX, 4.2, 2.5);
      if (condition === "normal") {
        sunLightRef.current.intensity = THREE.MathUtils.lerp(14, 46, Math.min(1, p * 4));
        sunLightRef.current.color.set("#FFF7ED");
      } else if (condition === "shading") {
        sunLightRef.current.intensity = 14;
        sunLightRef.current.color.set("#94A3B8");
      } else {
        sunLightRef.current.intensity = 52;
        sunLightRef.current.color.set("#FF7548");
      }
    }

    if (condition === "overheating") {
      twinShaderMat.uniforms.uColor.value.set("#FF7548");
    } else if (condition === "shading") {
      twinShaderMat.uniforms.uColor.value.set("#64748B");
    } else {
      twinShaderMat.uniforms.uColor.value.set("#38BDF8");
    }

    // 4. Golden Achievement light sweep (85-100%)
    if (goldLightRef.current) {
      const goldWindow = THREE.MathUtils.smoothstep(p, 0.85, 0.96);
      goldLightRef.current.intensity = goldWindow * 38;
      goldLightRef.current.position.x = THREE.MathUtils.lerp(-3, 3, (p - 0.85) / 0.15);
    }

    // 5. Data packets along transmission curve
    const tA = (state.clock.elapsedTime * 0.45) % 1;
    const tB = (state.clock.elapsedTime * 0.45 + 0.5) % 1;
    if (packetARef.current) {
      packetARef.current.position.copy(linkCurve.getPoint(tA));
      packetARef.current.visible = split > 0.35;
    }
    if (packetBRef.current) {
      packetBRef.current.position.copy(linkCurve.getPoint(tB));
      packetBRef.current.visible = split > 0.35;
    }
  });

  return (
    <>
      <Environment files={STUDIO_HDRI_PATH} background={false} />
      <ambientLight intensity={0.14} />
      <spotLight
        ref={sunLightRef}
        position={[0, 4.2, 2.5]}
        angle={0.48}
        penumbra={0.85}
        intensity={20}
        castShadow
      />
      <spotLight
        ref={goldLightRef}
        position={[0, 3.5, 2.8]}
        angle={0.5}
        penumbra={0.9}
        intensity={0}
        color="#F5C451"
      />

      {/* Physical Solar Panel */}
      <group ref={physicalGroupRef}>
        <group
          scale={normalizedScale}
          position={centerOffset.clone().multiplyScalar(normalizedScale)}
        >
          <primitive object={physicalScene} />
        </group>
      </group>

      {/* Synchronized Digital Twin Wireframe Replica (from actual GLB geometry) */}
      <group ref={twinGroupRef}>
        <group
          scale={normalizedScale}
          position={centerOffset.clone().multiplyScalar(normalizedScale)}
        >
          {twinGeometries.map((geom, i) => (
            <mesh key={i} geometry={geom} material={twinShaderMat} />
          ))}
        </group>
      </group>

      {/* Animated Data Transmission Pathway */}
      <Line
        points={linkPoints}
        color={condition === "overheating" ? "#FF7548" : "#38BDF8"}
        lineWidth={1.2}
        transparent
        opacity={0.35}
      />
      <mesh ref={packetARef}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#38BDF8" />
      </mesh>
      <mesh ref={packetBRef}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#FF7548" />
      </mesh>

      <ContactShadows
        position={[0, -0.95, 0]}
        opacity={0.5}
        scale={8}
        blur={2.4}
        far={3}
        color="#000000"
      />
    </>
  );
}

interface SolarTwin3DSceneProps {
  scrollRef: React.MutableRefObject<number>;
  condition: SolarCondition;
  reducedMotion: boolean;
}

export default function SolarTwin3DScene({
  scrollRef,
  condition,
  reducedMotion,
}: SolarTwin3DSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0.75, 0.55, 1.55], fov: 38, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        powerPreference: "high-performance",
      }}
    >
      <Suspense fallback={null}>
        <SolarSceneContent
          scrollRef={scrollRef}
          condition={condition}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(SOLAR_MODEL_PATH, "/draco/");
