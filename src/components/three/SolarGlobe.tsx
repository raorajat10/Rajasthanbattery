"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import { useOnScreen } from "./useOnScreen";
import * as THREE from "three";
import { makePanelGlobeTexture } from "./textures";

/** The globe-and-sun from the logo, rebuilt in 3D. */
function Globe() {
  const tex = useMemo(() => makePanelGlobeTexture(), []);
  const globe = useRef<THREE.Mesh>(null);
  const rays = useRef<THREE.Group>(null);

  useFrame((state, dt) => {
    if (globe.current) globe.current.rotation.y += dt * 0.18;
    if (rays.current) rays.current.rotation.z -= dt * 0.12;
    const p = state.pointer;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, p.x * 0.6, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, p.y * 0.4, 0.04);
    state.camera.lookAt(0, 0, 0);
  });

  const rayGeo = useMemo(() => new THREE.ConeGeometry(0.09, 0.75, 4), []);

  return (
    <group rotation={[0.25, 0, -0.35]}>
      {/* sun behind, top-right like the logo */}
      <group position={[0.95, 0.9, -0.9]}>
        <mesh>
          <sphereGeometry args={[0.85, 48, 48]} />
          <meshBasicMaterial color="#f7b500" toneMapped={false} />
        </mesh>
        <group ref={rays}>
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const r = 1.32;
            return (
              <mesh key={i} geometry={rayGeo} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a - Math.PI / 2]} scale={[1, i % 2 ? 0.7 : 1, 1]}>
                <meshBasicMaterial color={i % 2 ? "#ffd65c" : "#f7b500"} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
        <pointLight intensity={30} color="#ffc23d" distance={8} />
      </group>

      {/* panel globe */}
      <mesh ref={globe} castShadow>
        <sphereGeometry args={[1.35, 96, 96]} />
        <meshPhysicalMaterial map={tex} roughness={0.22} metalness={0.25} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
    </group>
  );
}

export default function SolarGlobe() {
  const live = useOnScreen<HTMLDivElement>();
  return (
    <div ref={live.ref} className="size-full">
    <Canvas frameloop={live.on ? "always" : "never"} camera={{ position: [0, 0, 6], fov: 38 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.6}>
        <Globe />
      </Float>
      <Sparkles count={50} scale={[8, 6, 4]} size={3} speed={0.3} color="#ffd65c" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} color="#f7b500" position={[4, 2, 2]} scale={[3, 3, 1]} />
        <Lightformer form="ring" intensity={1.5} position={[-4, -1, 3]} scale={2} />
      </Environment>
    </Canvas>
    </div>
  );
}
